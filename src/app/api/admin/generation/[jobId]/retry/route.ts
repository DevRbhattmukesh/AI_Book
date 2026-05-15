import { createAdminClient } from '@/lib/supabase/admin'
import { requireAdmin } from '@/lib/auth/guard'
import { processJobs } from '@/lib/generation/process'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
) {
  const { jobId } = await params
  await requireAdmin()

  const admin = createAdminClient()

  const { data: job } = await admin
    .from('generation_jobs')
    .select('id, status, book_id')
    .eq('id', jobId)
    .single() as { data: { id: string; status: string; book_id: string } | null }

  if (!job) {
    return NextResponse.json({ error: 'Job not found' }, { status: 404 })
  }

  if (job.status !== 'failed') {
    return NextResponse.json({ error: 'Job is not in failed state' }, { status: 409 })
  }

  await admin
    .from('generation_jobs')
    .update({
      status: 'pending' as const,
      attempts: 0,
      error_message: null,
      next_retry_at: null,
      updated_at: new Date().toISOString(),
    } as never)
    .eq('id', jobId)

  await admin
    .from('books')
    .update({
      status: 'generating' as const,
      error_message: null,
      updated_at: new Date().toISOString(),
    } as never)
    .eq('id', job.book_id)

  processJobs().catch(() => {})

  return NextResponse.json({ success: true })
}
