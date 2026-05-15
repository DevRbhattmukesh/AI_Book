import { z } from 'zod'
import { UPLOAD_LIMITS } from '@/lib/constants'

export const requestUploadSchema = z.object({
  filename: z.string().min(1),
  content_type: z.enum(UPLOAD_LIMITS.allowed_mime_types),
  size_bytes: z.number().int().positive().max(UPLOAD_LIMITS.max_file_size_bytes),
})

export const confirmUploadSchema = z.object({
  storage_path: z.string().min(1),
  mime_type: z.enum(UPLOAD_LIMITS.allowed_mime_types),
  size_bytes: z.number().int().positive().max(UPLOAD_LIMITS.max_file_size_bytes),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  input_role: z.enum(['front_face', 'side_face', 'full_body', 'other']).optional(),
})
