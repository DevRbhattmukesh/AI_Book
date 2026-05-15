import { createServerSupabaseClient } from '@/lib/supabase/server'
import { createBookSchema } from '@/lib/validations/book'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const parsed = createBookSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const { data: template } = await supabase
    .from('templates')
    .select('id, page_count')
    .eq('id', parsed.data.template_id)
    .eq('is_active', true)
    .single() as { data: { id: string; page_count: number } | null }

  if (!template) {
    return NextResponse.json({ error: 'Template not found' }, { status: 404 })
  }

  const { data: book, error } = await supabase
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
    .single() as { data: { id: string } | null; error: { message: string } | null }

  if (error || !book) {
    return NextResponse.json(
      { error: error?.message || 'Failed to create book' },
      { status: 500 }
    )
  }

  return NextResponse.json({ id: book.id }, { status: 201 })
}
