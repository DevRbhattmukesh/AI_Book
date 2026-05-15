import { requireAuth } from '@/lib/auth/guard'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { WizardProvider } from '@/components/wizard/wizard-provider'
import { WizardShell } from '@/components/wizard/wizard-shell'
import type { Database } from '@/types/database'

type BookRow = Database['public']['Tables']['books']['Row']
type ImageRow = Database['public']['Tables']['images']['Row']

export default async function WizardLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ bookId: string }>
}) {
  const { bookId } = await params
  const user = await requireAuth()
  const supabase = await createServerSupabaseClient()

  const { data: book } = await supabase
    .from('books')
    .select('*, images(*)')
    .eq('id', bookId)
    .eq('user_id', user.id)
    .single() as { data: (BookRow & { images: ImageRow[] }) | null }

  if (!book) notFound()
  if (book.status !== 'draft') redirect('/dashboard')

  return (
    <WizardProvider initialBook={book}>
      <WizardShell>{children}</WizardShell>
    </WizardProvider>
  )
}
