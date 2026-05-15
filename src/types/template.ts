export interface PageSpec {
  page_number: number
  scene_key: string
  display_text: string
  image_prompt: string
  layout: string
}

export interface CoverSpec {
  layout: string
  title_text: string
  image_prompt: string
}

export interface ReplacementSchema {
  placeholders: string[]
}

export interface Template {
  id: string
  slug: string
  title: string
  theme: string
  age_band: string | null
  page_count: number
  is_active: boolean
  cover_spec: CoverSpec
  page_specs: PageSpec[]
  replacement_schema: ReplacementSchema
  demo_preview_path: string | null
  created_by: string | null
  created_at: string
  updated_at: string
}
