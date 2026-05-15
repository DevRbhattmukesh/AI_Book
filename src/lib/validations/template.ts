import { z } from 'zod'

export const templateFormSchema = z.object({
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers, and hyphens'),
  title: z.string().min(1).max(200),
  theme: z.string().min(1).max(100),
  age_band: z.string().max(50).optional().nullable(),
  page_count: z.number().int().min(5).max(30),
  is_active: z.boolean().default(true),
  cover_spec: z.string().min(2),
  page_specs: z.string().min(2),
  replacement_schema: z.string().min(2),
})

export function parseJsonField(value: string, fieldName: string): unknown {
  try {
    return JSON.parse(value)
  } catch {
    throw new Error(`${fieldName} must be valid JSON`)
  }
}
