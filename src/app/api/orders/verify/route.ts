import { createServerSupabaseClient } from '@/lib/supabase/server'
import { verifyPaymentSignature } from '@/lib/razorpay/verify'
import { verifyPaymentSchema } from '@/lib/validations/order'
import { generateFinalPdf } from '@/lib/generation/final-pdf'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const parsed = verifyPaymentSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data

  const { data: order } = await supabase
    .from('orders')
    .select('id, book_id, payment_status, provider_order_id')
    .eq('id', orderId)
    .eq('user_id', user.id)
    .single() as { data: { id: string; book_id: string; payment_status: string; provider_order_id: string | null } | null }

  if (!order) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 })
  }

  if (order.payment_status === 'paid') {
    return NextResponse.json({ success: true, alreadyPaid: true })
  }

  if (order.payment_status !== 'pending') {
    return NextResponse.json({ error: 'Order is not in pending state' }, { status: 409 })
  }

  const isValid = verifyPaymentSignature({
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
    signature: razorpay_signature,
  })

  if (!isValid) {
    await supabase
      .from('orders')
      .update({
        payment_status: 'failed' as const,
        updated_at: new Date().toISOString(),
      } as never)
      .eq('id', orderId)

    return NextResponse.json({ error: 'Invalid payment signature' }, { status: 400 })
  }

  await supabase
    .from('orders')
    .update({
      payment_status: 'paid' as const,
      provider_payment_id: razorpay_payment_id,
      paid_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    } as never)
    .eq('id', orderId)
    .eq('payment_status', 'pending')

  await supabase
    .from('books')
    .update({
      status: 'paid' as const,
      updated_at: new Date().toISOString(),
    } as never)
    .eq('id', order.book_id)

  generateFinalPdf(order.book_id).catch(() => {})

  return NextResponse.json({ success: true })
}
