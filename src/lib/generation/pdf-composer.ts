import { PDFDocument } from 'pdf-lib'
import { createAdminClient } from '@/lib/supabase/admin'
import { markJobCompleted, markJobFailed } from './queue'
import { applyWatermark } from './watermark'
import type { GenerationJobRow } from '@/types/generation'

export async function handlePdfComposition(job: GenerationJobRow): Promise<void> {
  const admin = createAdminClient()
  const startTime = Date.now()

  try {
    const { data: book } = await admin
      .from('books')
      .select('id, user_id, page_count')
      .eq('id', job.book_id)
      .single() as { data: { id: string; user_id: string; page_count: number } | null }

    if (!book) throw new Error('Book not found')

    const { data: generatedImages } = await admin
      .from('images')
      .select('page_number, storage_path, mime_type')
      .eq('book_id', book.id)
      .in('image_kind', ['generated_page', 'cover'])
      .eq('status', 'generated')
      .order('page_number', { ascending: true }) as {
        data: { page_number: number; storage_path: string; mime_type: string }[] | null
      }

    if (!generatedImages || generatedImages.length === 0) {
      throw new Error('No generated images found')
    }

    const pdf = await PDFDocument.create()

    for (const img of generatedImages) {
      const { data: fileData, error: downloadError } = await admin.storage
        .from('book-previews')
        .download(img.storage_path)

      if (downloadError || !fileData) {
        throw new Error(`Failed to download ${img.storage_path}: ${downloadError?.message}`)
      }

      const arrayBuffer = await fileData.arrayBuffer()
      const imageBytes = new Uint8Array(arrayBuffer)

      let embeddedImage
      if (img.mime_type === 'image/png') {
        embeddedImage = await pdf.embedPng(imageBytes)
      } else {
        embeddedImage = await pdf.embedJpg(imageBytes)
      }

      const page = pdf.addPage([embeddedImage.width, embeddedImage.height])
      page.drawImage(embeddedImage, {
        x: 0,
        y: 0,
        width: embeddedImage.width,
        height: embeddedImage.height,
      })
    }

    const rawPdfBytes = await pdf.save()
    const watermarkedBytes = await applyWatermark(rawPdfBytes)

    const pdfPath = `${book.user_id}/${book.id}/preview.pdf`
    const { error: uploadError } = await admin.storage
      .from('book-previews')
      .upload(pdfPath, watermarkedBytes, { contentType: 'application/pdf', upsert: true })

    if (uploadError) throw new Error(`PDF upload failed: ${uploadError.message}`)

    await admin
      .from('books')
      .update({
        status: 'preview_ready' as const,
        preview_pdf_path: pdfPath,
        preview_ready_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      } as never)
      .eq('id', book.id)

    await markJobCompleted(job.id, pdfPath, Date.now() - startTime)
  } catch (err) {
    await markJobFailed(job.id, err instanceof Error ? err.message : 'PDF composition failed')
  }
}
