import { requireAuth } from '@/lib/auth/guard'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { BookStatusClient } from './book-status-client'

export default async function BookPage({
  params,
}: {
  params: Promise<{ bookId: string }>
}) {
  const { bookId } = await params
  const user = await requireAuth()
  const supabase = await createServerSupabaseClient()

  const { data: book } = await supabase
    .from('books')
    .select('id, status, child_name, draft_name, page_count, style')
    .eq('id', bookId)
    .eq('user_id', user.id)
    .single() as { data: {
      id: string; status: string; child_name: string | null;
      draft_name: string | null; page_count: number | null; style: string | null
    } | null }

  if (!book) notFound()
  if (book.status === 'draft') redirect(`/create/${book.id}/photos`)

  const bookName = book.draft_name || (book.child_name ? `${book.child_name}'s Book` : 'My Book')

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900">{bookName}</h1>
      <BookStatusClient
        bookId={book.id}
        bookName={bookName}
        userEmail={user.email!}
        initialStatus={book.status}
      />
    </div>
  )
}
