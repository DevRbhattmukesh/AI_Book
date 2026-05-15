import { createAdminClient } from '@/lib/supabase/admin'
import { createJobs, markJobCompleted, markJobFailed } from './queue'
import { GENERATION } from '@/lib/constants'
import type { GenerationJobRow } from '@/types/generation'
import type { PageSpec, CoverSpec } from '@/types/template'

interface BookWithTemplate {
  id: string
  user_id: string
  template_id: string
  child_name: string | null
  page_count: number
  template: {
    page_specs: PageSpec[]
    cover_spec: CoverSpec
  }
}

export async function handleOrchestration(job: GenerationJobRow): Promise<void> {
  const admin = createAdminClient()
  const startTime = Date.now()

  try {
    const { data: book } = await admin
      .from('books')
      .select('id, user_id, template_id, child_name, page_count')
      .eq('id', job.book_id)
      .single() as { data: { id: string; user_id: string; template_id: string; child_name: string | null; page_count: number } | null }

    if (!book || !book.template_id) {
      throw new Error('Book or template not found')
    }

    const { data: template } = await admin
      .from('templates')
      .select('page_specs, cover_spec')
      .eq('id', book.template_id)
      .single() as { data: { page_specs: PageSpec[]; cover_spec: CoverSpec } | null }

    if (!template) {
      throw new Error('Template not found')
    }

    await admin
      .from('books')
      .update({ status: 'generating' as const, updated_at: new Date().toISOString() } as never)
      .eq('id', book.id)

    const pageSpecs = (template.page_specs as PageSpec[]).slice(0, book.page_count)

    const pageJobs = pageSpecs.map((spec) => ({
      book_id: book.id,
      job_type: 'generate_page' as const,
      page_number: spec.page_number,
      status: 'pending' as const,
      attempts: 0,
      max_attempts: GENERATION.max_attempts,
    }))

    pageJobs.push({
      book_id: book.id,
      job_type: 'generate_page' as const,
      page_number: 0,
      status: 'pending' as const,
      attempts: 0,
      max_attempts: GENERATION.max_attempts,
    })

    await createJobs(pageJobs)
    await markJobCompleted(job.id, undefined, Date.now() - startTime)
  } catch (err) {
    await markJobFailed(job.id, err instanceof Error ? err.message : 'Orchestration failed')
  }
}
