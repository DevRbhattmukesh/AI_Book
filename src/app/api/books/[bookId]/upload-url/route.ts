import { createServerSupabaseClient } from '@/lib/supabase/server'
import { requestUploadSchema } from '@/lib/validations/image'
import { createSignedUploadUrl } from '@/lib/storage/upload'
import { UPLOAD_LIMITS } from '@/lib/constants'
import { NextRequest, NextResponse } from 'next/server'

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
  const parsed = requestUploadSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const { data: book } = await supabase
    .from('books')
    .select('id, status')
    .eq('id', bookId)
    .eq('user_id', user.id)
    .eq('status', 'draft')
    .single()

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

  const { signedUrl, storagePath } = await createSignedUploadUrl(
    bookId,
    user.id,
    parsed.data.filename
  )

  return NextResponse.json({ signedUrl, storagePath })
}
