import { claimNextJob } from './queue'
import { handleOrchestration } from './orchestrator'
import { handlePageGeneration } from './page-generator'
import { handlePdfComposition } from './pdf-composer'
import type { GenerationJobRow, JobHandler } from '@/types/generation'

const MAX_JOBS_PER_INVOCATION = 10

const handlers: Record<string, JobHandler> = {
  orchestrate_book: handleOrchestration,
  generate_page: handlePageGeneration,
  compose_pdf: handlePdfComposition,
}

export async function processJobs(): Promise<{ processed: number; errors: number }> {
  let processed = 0
  let errors = 0

  for (let i = 0; i < MAX_JOBS_PER_INVOCATION; i++) {
    const job = await claimNextJob()
    if (!job) break

    const handler = handlers[job.job_type]
    if (!handler) {
      errors++
      continue
    }

    try {
      await handler(job as GenerationJobRow)
      processed++
    } catch {
      errors++
    }
  }

  return { processed, errors }
}
