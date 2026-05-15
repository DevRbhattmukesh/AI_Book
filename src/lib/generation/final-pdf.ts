import { PDFDocument } from 'pdf-lib'
import { createAdminClient } from '@/lib/supabase/admin'

export async function generateFinalPdf(bookId: string): Promise<string> {
  const admin = createAdminClient()

  const { data: book } = await admin
    .from('books')
    .select('id, user_id, final_pdf_path')
    .eq('id', bookId)
    .single() as { data: { id: string; user_id: string; final_pdf_path: string | null } | null }

  if (!book) throw new Error('Book not found')
  if (book.final_pdf_path) return book.final_pdf_path

  const { data: generatedImages } = await admin
    .from('images')
    .select('page_number, storage_path, mime_type')
    .eq('book_id', bookId)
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
      throw new Error(`Failed to download ${img.storage_path}`)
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

  const pdfBytes = await pdf.save()
  const pdfPath = `${book.user_id}/${bookId}/final.pdf`

  const { error: uploadError } = await admin.storage
    .from('book-finals')
    .upload(pdfPath, pdfBytes, { contentType: 'application/pdf', upsert: true })

  if (uploadError) throw new Error(`Final PDF upload failed: ${uploadError.message}`)

  await admin
    .from('books')
    .update({
      final_pdf_path: pdfPath,
      updated_at: new Date().toISOString(),
    } as never)
    .eq('id', bookId)

  return pdfPath
}
