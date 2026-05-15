import type { Database } from './database'

export type GenerationJobRow = Database['public']['Tables']['generation_jobs']['Row']
export type GenerationJobInsert = Database['public']['Tables']['generation_jobs']['Insert']
export type JobType = GenerationJobRow['job_type']
export type JobStatus = GenerationJobRow['status']

export interface ImageGenerationAdapter {
  generatePageImage(params: {
    prompt: string
    style: 'cartoon' | 'realistic'
    pageNumber: number
    width: number
    height: number
  }): Promise<{ buffer: Buffer; mimeType: 'image/png' | 'image/jpeg' }>
}

export interface JobHandler {
  (job: GenerationJobRow): Promise<void>
}

export interface BookJobProgress {
  total: number
  completed: number
  failed: number
}
