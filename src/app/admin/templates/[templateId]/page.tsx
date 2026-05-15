import { createAdminClient } from '@/lib/supabase/admin'
import { notFound, redirect } from 'next/navigation'
import { templateFormSchema, parseJsonField } from '@/lib/validations/template'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface TemplateRow {
  id: string
  slug: string
  title: string
  theme: string
  age_band: string | null
  page_count: number
  is_active: boolean
  cover_spec: unknown
  page_specs: unknown
  replacement_schema: unknown
}

export default async function EditTemplatePage({
  params,
}: {
  params: Promise<{ templateId: string }>
}) {
  const { templateId } = await params
  const supabase = createAdminClient()

  const { data: template } = await supabase
    .from('templates')
    .select('id, slug, title, theme, age_band, page_count, is_active, cover_spec, page_specs, replacement_schema')
    .eq('id', templateId)
    .single() as { data: TemplateRow | null }

  if (!template) notFound()

  async function updateTemplate(formData: FormData) {
    'use server'

    const raw = {
      slug: formData.get('slug') as string,
      title: formData.get('title') as string,
      theme: formData.get('theme') as string,
      age_band: (formData.get('age_band') as string) || null,
      page_count: parseInt(formData.get('page_count') as string, 10),
      is_active: formData.get('is_active') === 'on',
      cover_spec: formData.get('cover_spec') as string,
      page_specs: formData.get('page_specs') as string,
      replacement_schema: formData.get('replacement_schema') as string,
    }

    const parsed = templateFormSchema.parse(raw)

    const coverSpec = parseJsonField(parsed.cover_spec, 'Cover Spec')
    const pageSpecs = parseJsonField(parsed.page_specs, 'Page Specs')
    const replacementSchema = parseJsonField(parsed.replacement_schema, 'Replacement Schema')

    const admin = createAdminClient()
    await admin
      .from('templates')
      .update({
        slug: parsed.slug,
        title: parsed.title,
        theme: parsed.theme,
        age_band: parsed.age_band,
        page_count: parsed.page_count,
        is_active: parsed.is_active,
        cover_spec: coverSpec,
        page_specs: pageSpecs,
        replacement_schema: replacementSchema,
        updated_at: new Date().toISOString(),
      } as never)
      .eq('id', templateId)

    redirect('/admin/templates')
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Edit Template</h1>
      <p className="mt-1 text-sm text-gray-500">ID: {template.id}</p>

      <Card className="mt-6">
        <form action={updateTemplate} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700">Title *</label>
              <Input id="title" name="title" required defaultValue={template.title} className="mt-1" />
            </div>
            <div>
              <label htmlFor="slug" className="block text-sm font-medium text-gray-700">Slug *</label>
              <Input id="slug" name="slug" required defaultValue={template.slug} className="mt-1" />
            </div>
            <div>
              <label htmlFor="theme" className="block text-sm font-medium text-gray-700">Theme *</label>
              <Input id="theme" name="theme" required defaultValue={template.theme} className="mt-1" />
            </div>
            <div>
              <label htmlFor="age_band" className="block text-sm font-medium text-gray-700">Age Band</label>
              <Input id="age_band" name="age_band" defaultValue={template.age_band || ''} className="mt-1" />
            </div>
            <div>
              <label htmlFor="page_count" className="block text-sm font-medium text-gray-700">Page Count *</label>
              <Input id="page_count" name="page_count" type="number" required defaultValue={template.page_count} min={5} max={30} className="mt-1" />
            </div>
            <div className="flex items-center gap-2 pt-6">
              <input id="is_active" name="is_active" type="checkbox" defaultChecked={template.is_active} className="h-4 w-4 rounded border-gray-300" />
              <label htmlFor="is_active" className="text-sm font-medium text-gray-700">Active</label>
            </div>
          </div>

          <div>
            <label htmlFor="cover_spec" className="block text-sm font-medium text-gray-700">Cover Spec (JSON) *</label>
            <textarea
              id="cover_spec"
              name="cover_spec"
              required
              rows={4}
              defaultValue={JSON.stringify(template.cover_spec, null, 2)}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 font-mono text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>

          <div>
            <label htmlFor="page_specs" className="block text-sm font-medium text-gray-700">Page Specs (JSON array) *</label>
            <textarea
              id="page_specs"
              name="page_specs"
              required
              rows={8}
              defaultValue={JSON.stringify(template.page_specs, null, 2)}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 font-mono text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>

          <div>
            <label htmlFor="replacement_schema" className="block text-sm font-medium text-gray-700">Replacement Schema (JSON) *</label>
            <textarea
              id="replacement_schema"
              name="replacement_schema"
              required
              rows={3}
              defaultValue={JSON.stringify(template.replacement_schema, null, 2)}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 font-mono text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
