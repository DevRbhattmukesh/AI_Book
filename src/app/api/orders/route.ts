import { createServerSupabaseClient } from '@/lib/supabase/server'
import { getRazorpayClient } from '@/lib/razorpay/client'
import { createOrderSchema } from '@/lib/validations/order'
import { PRICING } from '@/lib/constants'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const parsed = createOrderSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const { bookId, productType } = parsed.data

  const { data: book } = await supabase
    .from('books')
    .select('id, status, child_name, draft_name')
    .eq('id', bookId)
    .eq('user_id', user.id)
    .single() as { data: { id: string; status: string; child_name: string | null; draft_name: string | null } | null }

  if (!book) {
    return NextResponse.json({ error: 'Book not found' }, { status: 404 })
  }

  if (book.status !== 'preview_ready' && book.status !== 'payment_pending') {
    return NextResponse.json({ error: 'Book is not ready for purchase' }, { status: 409 })
  }

  const thirtyMinAgo = new Date(Date.now() - 30 * 60 * 1000).toISOString()
  const { data: existingOrder } = await supabase
    .from('orders')
    .select('id, provider_order_id, amount_paise')
    .eq('book_id', bookId)
    .eq('product_type', productType)
    .eq('payment_status', 'pending')
    .gte('created_at', thirtyMinAgo)
    .single() as { data: { id: string; provider_order_id: string | null; amount_paise: number } | null }

  if (existingOrder && existingOrder.provider_order_id) {
    return NextResponse.json({
      orderId: existingOrder.id,
      razorpayOrderId: existingOrder.provider_order_id,
      amount: existingOrder.amount_paise,
      currency: 'INR',
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    })
  }

  const pricing = PRICING[productType]
  const razorpay = getRazorpayClient()

  const razorpayOrder = await razorpay.orders.create({
    amount: pricing.amount_paise,
    currency: 'INR',
    receipt: `book_${bookId}_${productType}`,
    notes: {
      bookId,
      productType,
      userId: user.id,
    },
  })

  const { data: order, error } = await supabase
    .from('orders')
    .insert({
      book_id: bookId,
      user_id: user.id,
      product_type: productType,
      amount_paise: pricing.amount_paise,
      currency: 'INR',
      payment_provider: 'razorpay' as const,
      provider_order_id: razorpayOrder.id,
      payment_status: 'pending' as const,
      fulfilment_status: 'none' as const,
    } as never)
    .select('id')
    .single() as { data: { id: string } | null; error: { message: string } | null }

  if (error || !order) {
    return NextResponse.json(
      { error: error?.message || 'Failed to create order' },
      { status: 500 }
    )
  }

  await supabase
    .from('books')
    .update({ status: 'payment_pending' as const, updated_at: new Date().toISOString() } as never)
    .eq('id', bookId)

  return NextResponse.json({
    orderId: order.id,
    razorpayOrderId: razorpayOrder.id,
    amount: pricing.amount_paise,
    currency: 'INR',
    keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
  }, { status: 201 })
}
