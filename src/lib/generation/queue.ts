import { createAdminClient } from '@/lib/supabase/admin'
import type { GenerationJobRow, GenerationJobInsert, BookJobProgress } from '@/types/generation'

export async function claimNextJob(): Promise<GenerationJobRow | null> {
  const admin = createAdminClient()

  const { data: pending } = await admin
    .from('generation_jobs')
    .select('id')
    .eq('status', 'pending')
    .or('next_retry_at.is.null,next_retry_at.lte.' + new Date().toISOString())
    .order('created_at', { ascending: true })
    .limit(1)
    .single() as { data: { id: string } | null }

  if (!pending) return null

  const { data: claimed } = await admin
    .from('generation_jobs')
    .update({
      status: 'processing' as const,
      started_at: new Date().toISOString(),
      attempts: undefined,
      updated_at: new Date().toISOString(),
    } as never)
    .eq('id', pending.id)
    .eq('status', 'pending')
    .select()
    .single() as { data: GenerationJobRow | null }

  if (!claimed) return null

  await admin
    .from('generation_jobs')
    .update({ attempts: (claimed.attempts || 0) + 1 } as never)
    .eq('id', claimed.id)

  return { ...claimed, attempts: (claimed.attempts || 0) + 1 }
}

export async function markJobCompleted(
  jobId: string,
  outputPath?: string,
  latencyMs?: number
): Promise<void> {
  const admin = createAdminClient()
  await admin
    .from('generation_jobs')
    .update({
      status: 'completed' as const,
      output_path: outputPath ?? null,
      latency_ms: latencyMs ?? null,
      completed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    } as never)
    .eq('id', jobId)
}

export async function markJobFailed(
  jobId: string,
  errorMessage: string
): Promise<{ permanent: boolean }> {
  const admin = createAdminClient()

  const { data: job } = await admin
    .from('generation_jobs')
    .select('attempts, max_attempts, book_id')
    .eq('id', jobId)
    .single() as { data: { attempts: number; max_attempts: number; book_id: string } | null }

  if (!job) return { permanent: true }

  const permanent = job.attempts >= job.max_attempts

  if (permanent) {
    await admin
      .from('generation_jobs')
      .update({
        status: 'failed' as const,
        error_message: errorMessage,
        completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      } as never)
      .eq('id', jobId)

    await admin
      .from('books')
      .update({
        status: 'generation_failed' as const,
        error_message: errorMessage,
        updated_at: new Date().toISOString(),
      } as never)
      .eq('id', job.book_id)
  } else {
    const backoffMs = Math.pow(2, job.attempts) * 1000
    const nextRetry = new Date(Date.now() + backoffMs).toISOString()
    await admin
      .from('generation_jobs')
      .update({
        status: 'pending' as const,
        error_message: errorMessage,
        next_retry_at: nextRetry,
        updated_at: new Date().toISOString(),
      } as never)
      .eq('id', jobId)
  }

  return { permanent }
}

export async function createJobs(jobs: GenerationJobInsert[]): Promise<void> {
  const admin = createAdminClient()
  await admin.from('generation_jobs').insert(jobs as never[])
}

export async function getBookJobProgress(bookId: string): Promise<BookJobProgress> {
  const admin = createAdminClient()

  const { count: total } = await admin
    .from('generation_jobs')
    .select('id', { count: 'exact', head: true })
    .eq('book_id', bookId)
    .in('job_type', ['generate_page'])

  const { count: completed } = await admin
    .from('generation_jobs')
    .select('id', { count: 'exact', head: true })
    .eq('book_id', bookId)
    .eq('job_type', 'generate_page')
    .eq('status', 'completed')

  const { count: failed } = await admin
    .from('generation_jobs')
    .select('id', { count: 'exact', head: true })
    .eq('book_id', bookId)
    .eq('job_type', 'generate_page')
    .eq('status', 'failed')

  return {
    total: total ?? 0,
    completed: completed ?? 0,
    failed: failed ?? 0,
  }
}

