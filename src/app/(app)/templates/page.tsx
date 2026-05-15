import { Card } from '@/components/ui/card'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { Sparkles } from 'lucide-react'
import Link from 'next/link'

interface TemplateRow {
  id: string
  slug: string
  title: string
  theme: string
  age_band: string | null
  page_count: number
}

export default async function TemplatesPage() {
  const supabase = await createServerSupabaseClient()
  const { data: templates } = await supabase
    .from('templates')
    .select('id, slug, title, theme, age_band, page_count')
    .eq('is_active', true)
    .order('created_at', { ascending: false }) as { data: TemplateRow[] | null }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900">Story Templates</h1>
      <p className="mt-2 text-gray-600">
        Choose a story for your child. Each template creates a unique 15-page illustrated book.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {templates?.map((template) => (
          <Link key={template.id} href={`/create?template=${template.slug}`}>
            <Card className="group cursor-pointer transition-shadow hover:shadow-md">
              <div className="flex h-32 items-center justify-center rounded-lg bg-gradient-to-br from-primary-100 to-accent-100">
                <Sparkles className="h-10 w-10 text-primary-500 transition-transform group-hover:scale-110" />
              </div>
              <h3 className="mt-4 font-semibold text-gray-900">{template.title}</h3>
              <p className="mt-1 text-sm text-gray-500 capitalize">
                {template.theme} &middot; {template.page_count} pages
                {template.age_band && ` · Ages ${template.age_band}`}
              </p>
            </Card>
          </Link>
        ))}

        {(!templates || templates.length === 0) && (
          <p className="col-span-full text-center text-sm text-gray-500">
            No templates available yet. Check back soon!
          </p>
        )}
      </div>
    </div>
  )
}
