import { createAdminClient } from '@/lib/supabase/admin'
import { requireAdmin } from '@/lib/auth/guard'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ bookId: string }> }
) {
  const { bookId } = await params
  await requireAdmin()

  const admin = createAdminClient()

  const { data: book } = await admin
    .from('books')
    .select('final_pdf_path, preview_pdf_path')
    .eq('id', bookId)
    .single() as { data: { final_pdf_path: string | null; preview_pdf_path: string | null } | null }

  if (!book) {
    return NextResponse.json({ error: 'Book not found' }, { status: 404 })
  }

  const pdfPath = book.final_pdf_path || book.preview_pdf_path
  if (!pdfPath) {
    return NextResponse.json({ error: 'No PDF available' }, { status: 404 })
  }

  const bucket = book.final_pdf_path ? 'book-finals' : 'book-previews'
  const { data: signedUrl } = await admin.storage
    .from(bucket)
    .createSignedUrl(pdfPath, 3600)

  if (!signedUrl?.signedUrl) {
    return NextResponse.json({ error: 'Failed to generate URL' }, { status: 500 })
  }

  return NextResponse.json({ url: signedUrl.signedUrl })
}
