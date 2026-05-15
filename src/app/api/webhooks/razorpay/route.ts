import { createAdminClient } from '@/lib/supabase/admin'
import { verifyWebhookSignature } from '@/lib/razorpay/verify'
import { generateFinalPdf } from '@/lib/generation/final-pdf'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const rawBody = await request.text()
  const signature = request.headers.get('x-razorpay-signature') || ''

  const isValid = verifyWebhookSignature(rawBody, signature)

  const admin = createAdminClient()
  let payload: Record<string, unknown>

  try {
    payload = JSON.parse(rawBody)
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const eventId = (payload.event_id as string) || crypto.randomUUID()
  const eventType = (payload.event as string) || 'unknown'

  const { error: insertError } = await admin
    .from('webhook_events')
    .insert({
      provider: 'razorpay',
      provider_event_id: eventId,
      event_type: eventType,
      payload: payload as never,
      signature_valid: isValid,
      processed: false,
    } as never)

  if (insertError?.code === '23505') {
    return NextResponse.json({ status: 'already_processed' })
  }

  if (!isValid) {
    await admin
      .from('webhook_events')
      .update({ processed: true, processing_result: 'invalid_signature' } as never)
      .eq('provider_event_id', eventId)
      .eq('provider', 'razorpay')

    return NextResponse.json({ status: 'invalid_signature' })
  }

  try {
    const entity = (payload.payload as Record<string, unknown>)?.payment as Record<string, unknown>
    const paymentEntity = (entity?.entity as Record<string, unknown>) || {}
    const razorpayOrderId = paymentEntity.order_id as string | undefined

    if (!razorpayOrderId) {
      await markProcessed(admin, eventId, 'no_order_id')
      return NextResponse.json({ status: 'no_order_id' })
    }

    const { data: order } = await admin
      .from('orders')
      .select('id, book_id, payment_status, product_type')
      .eq('provider_order_id', razorpayOrderId)
      .single() as { data: { id: string; book_id: string; payment_status: string; product_type: string } | null }

    if (!order) {
      await markProcessed(admin, eventId, 'order_not_found')
      return NextResponse.json({ status: 'order_not_found' })
    }

    if (eventType === 'payment.captured' || eventType === 'payment.authorized') {
      if (order.payment_status === 'paid') {
        await markProcessed(admin, eventId, 'already_paid')
        return NextResponse.json({ status: 'already_paid' })
      }

      const paymentId = paymentEntity.id as string || ''

      await admin
        .from('orders')
        .update({
          payment_status: 'paid' as const,
          provider_payment_id: paymentId,
          paid_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as never)
        .eq('id', order.id)
        .neq('payment_status', 'paid')

      await admin
        .from('books')
        .update({
          status: 'paid' as const,
          updated_at: new Date().toISOString(),
        } as never)
        .eq('id', order.book_id)

      generateFinalPdf(order.book_id).catch(() => {})
      await markProcessed(admin, eventId, 'payment_confirmed')
    } else if (eventType === 'payment.failed') {
      await admin
        .from('orders')
        .update({
          payment_status: 'failed' as const,
          updated_at: new Date().toISOString(),
        } as never)
        .eq('id', order.id)

      await markProcessed(admin, eventId, 'payment_failed')
    } else {
      await markProcessed(admin, eventId, `unhandled_event: ${eventType}`)
    }
  } catch (err) {
    await admin
      .from('webhook_events')
      .update({
        processed: true,
        error_message: err instanceof Error ? err.message : 'Processing error',
      } as never)
      .eq('provider_event_id', eventId)
      .eq('provider', 'razorpay')
  }

  return NextResponse.json({ status: 'ok' })
}

async function markProcessed(
  admin: ReturnType<typeof createAdminClient>,
  eventId: string,
  result: string
) {
  await admin
    .from('webhook_events')
    .update({ processed: true, processing_result: result } as never)
    .eq('provider_event_id', eventId)
    .eq('provider', 'razorpay')
}
