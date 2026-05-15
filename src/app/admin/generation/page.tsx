import { createAdminClient } from '@/lib/supabase/admin'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { redirect } from 'next/navigation'

interface JobRow {
  id: string
  book_id: string
  job_type: string
  page_number: number | null
  status: string
  attempts: number
  max_attempts: number
  error_message: string | null
  latency_ms: number | null
  created_at: string
  updated_at: string
}

export default async function AdminGenerationPage() {
  const supabase = createAdminClient()

  const { data: jobs } = await supabase
    .from('generation_jobs')
    .select('id, book_id, job_type, page_number, status, attempts, max_attempts, error_message, latency_ms, created_at, updated_at')
    .order('updated_at', { ascending: false })
    .limit(50) as { data: JobRow[] | null }

  async function retryJob(formData: FormData) {
    'use server'

    const jobId = formData.get('jobId') as string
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
      .eq('id', jobId)

    redirect('/admin/generation')
  }

  const statusBadgeVariant = (s: string) => {
    switch (s) {
      case 'completed': return 'success'
      case 'failed': return 'error'
      case 'processing': return 'warning'
      default: return 'default'
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Generation Jobs</h1>
      <p className="mt-1 text-sm text-gray-500">Recent jobs (last 50)</p>

      <div className="mt-6 space-y-3">
        {jobs?.map((job) => (
          <Card key={job.id} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge variant={statusBadgeVariant(job.status) as 'default' | 'success' | 'warning' | 'error'}>
                  {job.status}
                </Badge>
                <span className="text-sm font-medium text-gray-900">
                  {job.job_type.replace(/_/g, ' ')}
                </span>
                {job.page_number !== null && (
                  <span className="text-xs text-gray-500">Page {job.page_number}</span>
                )}
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-500">
                <span>Attempts: {job.attempts}/{job.max_attempts}</span>
                {job.latency_ms && <span>{job.latency_ms}ms</span>}
              </div>
            </div>

            {job.error_message && (
              <p className="rounded bg-red-50 px-3 py-1.5 text-xs text-red-700 font-mono">
                {job.error_message}
              </p>
            )}

            <div className="flex items-center justify-between text-xs text-gray-400">
              <span>Book: {job.book_id.slice(0, 8)}… &middot; {new Date(job.updated_at).toLocaleString('en-IN')}</span>
              {job.status === 'failed' && (
                <form action={retryJob}>
                  <input type="hidden" name="jobId" value={job.id} />
                  <Button type="submit" variant="secondary" size="sm">Retry</Button>
                </form>
              )}
            </div>
          </Card>
        ))}

        {(!jobs || jobs.length === 0) && (
          <p className="text-center text-sm text-gray-500 py-8">No generation jobs found.</p>
        )}
      </div>
    </div>
  )
}
