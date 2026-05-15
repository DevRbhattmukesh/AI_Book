import { z } from 'zod'

export const WIZARD_STEPS = ['photos', 'story', 'style', 'review'] as const
export type WizardStep = (typeof WIZARD_STEPS)[number]

export const wizardStepSchema = z.enum(WIZARD_STEPS)

export const createBookSchema = z.object({
  template_id: z.string().uuid(),
})

export const updateBookSchema = z.object({
  child_name: z.string().min(1).max(50).optional(),
  child_age: z.number().int().min(1).max(12).optional(),
  style: z.enum(['cartoon', 'realistic']).optional(),
  wizard_step: z.number().int().min(0).max(4).optional(),
  draft_name: z.string().max(100).optional(),
  consent_guardian_name: z.string().min(2).max(100).optional(),
  consent_version: z.string().optional(),
  consent_at: z.string().datetime().optional(),
  consent_ip: z.string().optional(),
  consent_user_agent: z.string().optional(),
  status: z.enum(['draft', 'submitted']).optional(),
})
