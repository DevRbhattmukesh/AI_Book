import { createServerSupabaseClient } from '@/lib/supabase/server'
import { deleteStorageFile } from '@/lib/storage/upload'
import { NextRequest, NextResponse } from 'next/server'

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ bookId: string; imageId: string }> }
) {
  const { bookId, imageId } = await params
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data: image } = await supabase
    .from('images')
    .select('id, storage_path, book_id, owner_user_id')
    .eq('id', imageId)
    .eq('book_id', bookId)
    .eq('owner_user_id', user.id)
    .single() as { data: { id: string; storage_path: string; book_id: string; owner_user_id: string } | null }

  if (!image) {
    return NextResponse.json({ error: 'Image not found' }, { status: 404 })
  }

  const { data: book } = await supabase
    .from('books')
    .select('status')
    .eq('id', bookId)
    .single() as { data: { status: string } | null }

  if (book?.status !== 'draft') {
    return NextResponse.json({ error: 'Book is not editable' }, { status: 409 })
  }

  try {
    await deleteStorageFile(image.storage_path)
  } catch {
    // Storage file may already be gone; continue with DB cleanup
  }

  await supabase.from('images').delete().eq('id', imageId)

  return new NextResponse(null, { status: 204 })
}
