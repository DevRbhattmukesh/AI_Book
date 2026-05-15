import { createServerSupabaseClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const { orderId } = await params
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data: order } = await supabase
    .from('orders')
    .select('id, book_id, payment_status, product_type')
    .eq('id', orderId)
    .eq('user_id', user.id)
    .single() as { data: { id: string; book_id: string; payment_status: string; product_type: string } | null }

  if (!order) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 })
  }

  if (order.payment_status !== 'paid') {
    return NextResponse.json({ error: 'Payment not completed' }, { status: 402 })
  }

  const { data: book } = await supabase
    .from('books')
    .select('final_pdf_path')
    .eq('id', order.book_id)
    .single() as { data: { final_pdf_path: string | null } | null }

  if (!book?.final_pdf_path) {
    return NextResponse.json({ error: 'Final PDF not ready yet' }, { status: 202 })
  }

  const admin = createAdminClient()
  const { data: signedUrl } = await admin.storage
    .from('book-finals')
    .createSignedUrl(book.final_pdf_path, 3600)

  if (!signedUrl?.signedUrl) {
    return NextResponse.json({ error: 'Failed to generate download URL' }, { status: 500 })
  }

  return NextResponse.json({ url: signedUrl.signedUrl })
}
