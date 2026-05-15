import { createAdminClient } from '@/lib/supabase/admin'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Plus } from 'lucide-react'

interface TemplateRow {
  id: string
  slug: string
  title: string
  theme: string
  age_band: string | null
  page_count: number
  is_active: boolean
  created_at: string
}

export default async function AdminTemplatesPage() {
  const supabase = createAdminClient()

  const { data: templates } = await supabase
    .from('templates')
    .select('id, slug, title, theme, age_band, page_count, is_active, created_at')
    .order('created_at', { ascending: false }) as { data: TemplateRow[] | null }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Templates</h1>
        <Link href="/admin/templates/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            New Template
          </Button>
        </Link>
      </div>

      <div className="mt-6 space-y-3">
        {templates?.map((t) => (
          <Link key={t.id} href={`/admin/templates/${t.id}`}>
            <Card className="flex items-center justify-between hover:shadow-md transition-shadow">
              <div>
                <h3 className="font-medium text-gray-900">{t.title}</h3>
                <p className="mt-0.5 text-sm text-gray-500">
                  {t.slug} &middot; {t.theme} &middot; {t.page_count} pages
                  {t.age_band && ` · Ages ${t.age_band}`}
                </p>
              </div>
              <Badge variant={t.is_active ? 'success' : 'default'}>
                {t.is_active ? 'Active' : 'Inactive'}
              </Badge>
            </Card>
          </Link>
        ))}

        {(!templates || templates.length === 0) && (
          <p className="text-center text-sm text-gray-500 py-8">
            No templates yet. Create your first one.
          </p>
        )}
      </div>
    </div>
  )
}
