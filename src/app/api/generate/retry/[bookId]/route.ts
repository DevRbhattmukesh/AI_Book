import { createServerSupabaseClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { processJobs } from '@/lib/generation/process'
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

  const { data: book } = await supabase
    .from('books')
    .select('id, status')
    .eq('id', bookId)
    .eq('user_id', user.id)
    .single() as { data: { id: string; status: string } | null }

  if (!book) {
    return NextResponse.json({ error: 'Book not found' }, { status: 404 })
  }

  if (book.status !== 'generation_failed') {
    return NextResponse.json({ error: 'Book is not in a failed state' }, { status: 409 })
  }

  const admin = createAdminClient()

  await admin
    .from('generation_jobs')
    .update({
      status: 'pending' as const,
      attempts: 0,
      error_message: null,
      next_retry_at: null,
      updated_at: new Date().toISOString(),
    } as never)
    .eq('book_id', bookId)
    .eq('status', 'failed')

  await admin
    .from('books')
    .update({
      status: 'generating' as const,
      error_message: null,
      error_code: null,
      updated_at: new Date().toISOString(),
    } as never)
    .eq('id', bookId)

  processJobs().catch(() => {})

  return NextResponse.json({ success: true })
}
