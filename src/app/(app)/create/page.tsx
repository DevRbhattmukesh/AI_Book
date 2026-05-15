import { requireAuth } from '@/lib/auth/guard'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Sparkles } from 'lucide-react'

interface TemplateRow {
  id: string
  slug: string
  title: string
  theme: string
  age_band: string | null
  page_count: number
}

export default async function CreatePage({
  searchParams,
}: {
  searchParams: Promise<{ template?: string }>
}) {
  const user = await requireAuth()
  const { template: templateSlug } = await searchParams
  const supabase = await createServerSupabaseClient()

  if (templateSlug) {
    const { data: template } = await supabase
      .from('templates')
      .select('id, slug, title, theme, page_count')
      .eq('slug', templateSlug)
      .eq('is_active', true)
      .single() as { data: TemplateRow | null }

    if (template) {
      const { data: book } = await supabase
        .from('books')
        .insert({
          user_id: user.id,
          template_id: template.id,
          status: 'draft' as const,
          wizard_step: 0,
          page_count: template.page_count,
          metadata: {},
        } as never)
        .select('id')
        .single() as { data: { id: string } | null }

      if (book) {
        redirect(`/create/${book.id}/photos`)
      }
    }
  }

  const { data: templates } = await supabase
    .from('templates')
    .select('id, slug, title, theme, age_band, page_count')
    .eq('is_active', true)
    .order('created_at', { ascending: false }) as { data: TemplateRow[] | null }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900">Choose a Story Template</h1>
      <p className="mt-2 text-gray-600">
        Pick a story to personalise for your child.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {templates?.map((t) => (
          <form key={t.id} action={`/create?template=${t.slug}`}>
            <Card className="group cursor-pointer transition-shadow hover:shadow-md">
              <div className="flex h-32 items-center justify-center rounded-lg bg-gradient-to-br from-primary-100 to-accent-100">
                <Sparkles className="h-10 w-10 text-primary-500 transition-transform group-hover:scale-110" />
              </div>
              <h3 className="mt-4 font-semibold text-gray-900">{t.title}</h3>
              <p className="mt-1 text-sm text-gray-500 capitalize">
                {t.theme} &middot; {t.page_count} pages
                {t.age_band && ` · Ages ${t.age_band}`}
              </p>
              <Button type="submit" className="mt-4 w-full">
                Start This Story
              </Button>
            </Card>
          </form>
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
