import { createServerSupabaseClient } from '@/lib/supabase/server'
import { updateBookSchema } from '@/lib/validations/book'
import { createJobs } from '@/lib/generation/queue'
import { processJobs } from '@/lib/generation/process'
import { GENERATION } from '@/lib/constants'
import { NextRequest, NextResponse } from 'next/server'
import type { Database } from '@/types/database'

type BookRow = Database['public']['Tables']['books']['Row']

export async function PATCH(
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
  const parsed = updateBookSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const { data: existing } = await supabase
    .from('books')
    .select('id, status')
    .eq('id', bookId)
    .eq('user_id', user.id)
    .single() as { data: { id: string; status: string } | null }

  if (!existing) {
    return NextResponse.json({ error: 'Book not found' }, { status: 404 })
  }
  if (existing.status !== 'draft') {
    return NextResponse.json({ error: 'Book is not editable' }, { status: 409 })
  }

  const { data: book, error } = await supabase
    .from('books')
    .update({ ...parsed.data, updated_at: new Date().toISOString() } as never)
    .eq('id', bookId)
    .select()
    .single() as { data: BookRow | null; error: { message: string } | null }

  if (error || !book) {
    return NextResponse.json(
      { error: error?.message || 'Failed to update book' },
      { status: 500 }
    )
  }

  if (parsed.data.status === 'submitted') {
    await supabase
      .from('books')
      .update({ status: 'queued' as const, updated_at: new Date().toISOString() } as never)
      .eq('id', bookId)

    await createJobs([{
      book_id: bookId,
      job_type: 'orchestrate_book' as const,
      status: 'pending' as const,
      attempts: 0,
      max_attempts: GENERATION.max_attempts,
    }])

    processJobs().catch(() => {})
  }

  return NextResponse.json(book)
}
