import { createServerSupabaseClient } from '@/lib/supabase/server'
import { confirmUploadSchema } from '@/lib/validations/image'
import { UPLOAD_LIMITS } from '@/lib/constants'
import { NextRequest, NextResponse } from 'next/server'
import type { Database } from '@/types/database'

type ImageRow = Database['public']['Tables']['images']['Row']

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ bookId: string }> }
) {
  const { bookId } = await params
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const parsed = confirmUploadSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const expectedPrefix = `uploads/${user.id}/${bookId}/`
  if (!parsed.data.storage_path.startsWith(expectedPrefix)) {
    return NextResponse.json({ error: 'Invalid storage path' }, { status: 403 })
  }

  const { data: book } = await supabase
    .from('books')
    .select('id, status')
    .eq('id', bookId)
    .eq('user_id', user.id)
    .eq('status', 'draft')
    .single() as { data: { id: string; status: string } | null }

  if (!book) {
    return NextResponse.json({ error: 'Book not found or not editable' }, { status: 404 })
  }

  const { count } = await supabase
    .from('images')
    .select('id', { count: 'exact', head: true })
    .eq('book_id', bookId)
    .eq('image_kind', 'uploaded')

  if ((count ?? 0) >= UPLOAD_LIMITS.max_images) {
    return NextResponse.json(
      { error: `Maximum ${UPLOAD_LIMITS.max_images} images allowed` },
      { status: 422 }
    )
  }

  const { data: image, error } = await supabase
    .from('images')
    .insert({
      book_id: bookId,
      owner_user_id: user.id,
      image_kind: 'uploaded' as const,
      input_role: parsed.data.input_role ?? null,
      storage_path: parsed.data.storage_path,
      mime_type: parsed.data.mime_type,
      size_bytes: parsed.data.size_bytes,
      width: parsed.data.width ?? null,
      height: parsed.data.height ?? null,
      sort_order: (count ?? 0) + 1,
      status: 'uploaded' as const,
    } as never)
    .select()
    .single() as { data: ImageRow | null; error: { message: string } | null }

  if (error || !image) {
    return NextResponse.json(
      { error: error?.message || 'Failed to save image record' },
      { status: 500 }
    )
  }

  return NextResponse.json(image, { status: 201 })
}
