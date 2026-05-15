import { createAdminClient } from '@/lib/supabase/admin'
import { markJobCompleted, markJobFailed, createJobs } from './queue'
import { interpolateTemplate, buildReplacements } from './template-interpolation'
import { getImageAdapter } from './adapters'
import { GENERATION } from '@/lib/constants'
import type { GenerationJobRow } from '@/types/generation'
import type { PageSpec, CoverSpec } from '@/types/template'

const PAGE_WIDTH = 800
const PAGE_HEIGHT = 1100

export async function handlePageGeneration(job: GenerationJobRow): Promise<void> {
  const admin = createAdminClient()
  const startTime = Date.now()

  try {
    const { data: book } = await admin
      .from('books')
      .select('id, user_id, template_id, child_name, child_age, draft_name, style')
      .eq('id', job.book_id)
      .single() as { data: {
        id: string; user_id: string; template_id: string;
        child_name: string | null; child_age: number | null;
        draft_name: string | null; style: 'cartoon' | 'realistic' | null
      } | null }

    if (!book || !book.template_id) {
      throw new Error('Book not found')
    }

    const { data: template } = await admin
      .from('templates')
      .select('page_specs, cover_spec')
      .eq('id', book.template_id)
      .single() as { data: { page_specs: PageSpec[]; cover_spec: CoverSpec } | null }

    if (!template) {
      throw new Error('Template not found')
    }

    const replacements = buildReplacements(book)
    let prompt: string

    if (job.page_number === 0) {
      const coverSpec = template.cover_spec as CoverSpec
      prompt = interpolateTemplate(coverSpec.image_prompt, replacements)
    } else {
      const pageSpecs = template.page_specs as PageSpec[]
      const spec = pageSpecs.find((s) => s.page_number === job.page_number)
      if (!spec) throw new Error(`PageSpec not found for page ${job.page_number}`)
      prompt = interpolateTemplate(spec.image_prompt, replacements)
    }

    const adapter = getImageAdapter()
    const { buffer, mimeType } = await adapter.generatePageImage({
      prompt,
      style: book.style || 'cartoon',
      pageNumber: job.page_number ?? 0,
      width: PAGE_WIDTH,
      height: PAGE_HEIGHT,
    })

    const ext = mimeType === 'image/png' ? 'png' : 'jpg'
    const storagePath = `${book.user_id}/${book.id}/pages/page-${job.page_number}.${ext}`

    const { error: uploadError } = await admin.storage
      .from('book-previews')
      .upload(storagePath, buffer, { contentType: mimeType, upsert: true })

    if (uploadError) throw new Error(`Upload failed: ${uploadError.message}`)

    await admin
      .from('images')
      .insert({
        book_id: book.id,
        owner_user_id: book.user_id,
        image_kind: job.page_number === 0 ? 'cover' : 'generated_page',
        storage_path: storagePath,
        mime_type: mimeType,
        width: PAGE_WIDTH,
        height: PAGE_HEIGHT,
        size_bytes: buffer.length,
        page_number: job.page_number,
        sort_order: job.page_number ?? 0,
        status: 'generated' as const,
      } as never)

    await markJobCompleted(job.id, storagePath, Date.now() - startTime)

    await checkAndTriggerCompose(job.book_id)
  } catch (err) {
    await markJobFailed(job.id, err instanceof Error ? err.message : 'Page generation failed')
  }
}

async function checkAndTriggerCompose(bookId: string): Promise<void> {
  const admin = createAdminClient()

  const { count: pending } = await admin
    .from('generation_jobs')
    .select('id', { count: 'exact', head: true })
    .eq('book_id', bookId)
    .eq('job_type', 'generate_page')
    .neq('status', 'completed')

  if ((pending ?? 1) === 0) {
    const { count: existingCompose } = await admin
      .from('generation_jobs')
      .select('id', { count: 'exact', head: true })
      .eq('book_id', bookId)
      .eq('job_type', 'compose_pdf')

    if ((existingCompose ?? 0) === 0) {
      await createJobs([{
        book_id: bookId,
        job_type: 'compose_pdf' as const,
        status: 'pending' as const,
        attempts: 0,
        max_attempts: GENERATION.max_attempts,
      }])
    }
  }
}
