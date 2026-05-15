import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Plus, BookOpen } from 'lucide-react'
import { createServerSupabaseClient } from '@/lib/supabase/server'

interface BookRow {
  id: string
  draft_name: string | null
  child_name: string | null
  status: string
  style: string | null
  created_at: string
}

export default async function DashboardPage() {
  const supabase = await createServerSupabaseClient()
  const { data: books } = await supabase
    .from('books')
    .select('id, draft_name, child_name, status, style, created_at')
    .order('created_at', { ascending: false }) as { data: BookRow[] | null }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">My Books</h1>
        <Link href="/create">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Create New Book
          </Button>
        </Link>
      </div>

      {books && books.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {books.map((book) => {
            const isDraft = book.status === 'draft'
            const href = isDraft ? `/create/${book.id}/photos` : `/book/${book.id}`
            const linkLabel = isDraft ? 'Continue editing →' : 'View book →'
            const badgeVariant = book.status === 'preview_ready' ? 'success'
              : book.status === 'generation_failed' ? 'error'
              : book.status === 'draft' ? 'default'
              : 'warning'

            return (
              <Card key={book.id} className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary-100">
                  <BookOpen className="h-6 w-6 text-primary-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate font-medium text-gray-900">
                      {book.draft_name || book.child_name || 'Untitled Book'}
                    </h3>
                    <Badge variant={badgeVariant as 'default' | 'success' | 'warning' | 'error'}>
                      {book.status.replace(/_/g, ' ')}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-gray-500 capitalize">
                    {book.style || 'no style yet'}
                  </p>
                  <Link
                    href={href}
                    className="mt-2 inline-block text-xs font-medium text-primary-600 hover:text-primary-700"
                  >
                    {linkLabel}
                  </Link>
                </div>
              </Card>
            )
          })}
        </div>
      ) : (
        <Card className="mt-6 text-center" padding="lg">
          <BookOpen className="mx-auto h-12 w-12 text-gray-300" />
          <h3 className="mt-4 font-medium text-gray-900">No books yet</h3>
          <p className="mt-1 text-sm text-gray-500">
            Create your first personalized storybook for your child.
          </p>
          <Link href="/create" className="mt-4 inline-block">
            <Button>Create My First Book</Button>
          </Link>
        </Card>
      )}
    </div>
  )
}
