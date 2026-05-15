import { createAdminClient } from '@/lib/supabase/admin'
import { requireAdmin } from '@/lib/auth/guard'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

const updateOrderSchema = z.object({
  fulfilment_status: z.enum([
    'none', 'queued', 'submitted_to_vendor', 'accepted_by_vendor',
    'printing', 'shipped', 'delivered', 'vendor_failed',
  ]).optional(),
  vendor_name: z.string().nullable().optional(),
  vendor_job_id: z.string().nullable().optional(),
  tracking_number: z.string().nullable().optional(),
  shipping_name: z.string().nullable().optional(),
  shipping_phone: z.string().nullable().optional(),
})

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const { orderId } = await params
  await requireAdmin()

  const body = await request.json()
  const parsed = updateOrderSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const admin = createAdminClient()
  const { data: order, error } = await admin
    .from('orders')
    .update({ ...parsed.data, updated_at: new Date().toISOString() } as never)
    .eq('id', orderId)
    .select()
    .single() as { data: unknown; error: { message: string } | null }

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(order)
}
