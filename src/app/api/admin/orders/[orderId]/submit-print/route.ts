import { createAdminClient } from '@/lib/supabase/admin'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/auth/guard'
import { getPrintVendor } from '@/lib/print'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const { orderId } = await params
  await requireAdmin()

  const admin = createAdminClient()

  const { data: order } = await admin
    .from('orders')
    .select('id, book_id, user_id, product_type, payment_status, fulfilment_status, shipping_name, shipping_phone, shipping_address_json')
    .eq('id', orderId)
    .single() as { data: {
      id: string; book_id: string; user_id: string; product_type: string;
      payment_status: string; fulfilment_status: string;
      shipping_name: string | null; shipping_phone: string | null;
      shipping_address_json: unknown | null
    } | null }

  if (!order) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 })
  }

  if (order.payment_status !== 'paid') {
    return NextResponse.json({ error: 'Order is not paid' }, { status: 409 })
  }

  if (order.product_type !== 'hardcover') {
    return NextResponse.json({ error: 'Only hardcover orders can be submitted to print' }, { status: 409 })
  }

  const { data: book } = await admin
    .from('books')
    .select('final_pdf_path')
    .eq('id', order.book_id)
    .single() as { data: { final_pdf_path: string | null } | null }

  if (!book?.final_pdf_path) {
    return NextResponse.json({ error: 'Final PDF not available' }, { status: 409 })
  }

  const vendor = getPrintVendor()
  const address = (order.shipping_address_json as Record<string, string>) || {
    line1: 'N/A', city: 'N/A', state: 'N/A', pincode: '000000', country: 'India',
  }

  const { vendorJobId } = await vendor.submitJob({
    orderId: order.id,
    bookId: order.book_id,
    pdfPath: book.final_pdf_path,
    productType: 'hardcover',
    shippingName: order.shipping_name || 'Customer',
    shippingPhone: order.shipping_phone || '',
    shippingAddress: {
      line1: address.line1 || '',
      line2: address.line2,
      city: address.city || '',
      state: address.state || '',
      pincode: address.pincode || '',
      country: address.country || 'India',
    },
  })

  await admin
    .from('orders')
    .update({
      fulfilment_status: 'submitted_to_vendor' as const,
      vendor_name: 'mock-vendor',
      vendor_job_id: vendorJobId,
      updated_at: new Date().toISOString(),
    } as never)
    .eq('id', orderId)

  return NextResponse.json({ vendorJobId })
}
