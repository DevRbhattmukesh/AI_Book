import { createServerSupabaseClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getBookJobProgress } from '@/lib/generation/queue'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ bookId: string }> }
) {
  const { bookId } = await params
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data: book } = await supabase
    .from('books')
    .select('id, status, preview_pdf_path, error_message, page_count')
    .eq('id', bookId)
    .eq('user_id', user.id)
    .single() as { data: {
      id: string; status: string; preview_pdf_path: string | null;
      error_message: string | null; page_count: number | null
    } | null }

  if (!book) {
    return NextResponse.json({ error: 'Book not found' }, { status: 404 })
  }

  const progress = await getBookJobProgress(bookId)

  let pages: { pageNumber: number; imageUrl: string }[] = []
  let previewPdfUrl: string | null = null

  if (book.status === 'preview_ready') {
    const admin = createAdminClient()

    const { data: generatedImages } = await admin
      .from('images')
      .select('page_number, storage_path')
      .eq('book_id', bookId)
      .in('image_kind', ['generated_page', 'cover'])
      .eq('status', 'generated')
      .order('page_number', { ascending: true }) as {
        data: { page_number: number; storage_path: string }[] | null
      }

    if (generatedImages) {
      const signedUrls = await Promise.all(
        generatedImages.map(async (img) => {
          const { data } = await admin.storage
            .from('book-previews')
            .createSignedUrl(img.storage_path, 3600)
          return {
            pageNumber: img.page_number ?? 0,
            imageUrl: data?.signedUrl || '',
          }
        })
      )
      pages = signedUrls.filter((p) => p.imageUrl)
    }

    if (book.preview_pdf_path) {
      const { data } = await admin.storage
        .from('book-previews')
        .createSignedUrl(book.preview_pdf_path, 3600)
      previewPdfUrl = data?.signedUrl || null
    }
  }

  return NextResponse.json({
    status: book.status,
    progress,
    errorMessage: book.error_message,
    previewPdfUrl,
    pages,
  })
}
