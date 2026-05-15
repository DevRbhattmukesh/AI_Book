import { createAdminClient } from '@/lib/supabase/admin'
import { notFound, redirect } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface OrderDetail {
  id: string
  book_id: string
  user_id: string
  product_type: string
  amount_paise: number
  currency: string
  payment_status: string
  provider_order_id: string | null
  provider_payment_id: string | null
  fulfilment_status: string
  shipping_name: string | null
  shipping_phone: string | null
  shipping_address_json: unknown | null
  vendor_name: string | null
  vendor_job_id: string | null
  tracking_number: string | null
  paid_at: string | null
  created_at: string
}

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ orderId: string }>
}) {
  const { orderId } = await params
  const supabase = createAdminClient()

  const { data: order } = await supabase
    .from('orders')
    .select('*')
    .eq('id', orderId)
    .single() as { data: OrderDetail | null }

  if (!order) notFound()

  async function updateFulfilment(formData: FormData) {
    'use server'

    const fulfilmentStatus = formData.get('fulfilment_status') as string
    const vendorName = (formData.get('vendor_name') as string) || null
    const vendorJobId = (formData.get('vendor_job_id') as string) || null
    const trackingNumber = (formData.get('tracking_number') as string) || null

    const admin = createAdminClient()
    await admin
      .from('orders')
      .update({
        fulfilment_status: fulfilmentStatus,
        vendor_name: vendorName,
        vendor_job_id: vendorJobId,
        tracking_number: trackingNumber,
        updated_at: new Date().toISOString(),
      } as never)
      .eq('id', orderId)

    redirect(`/admin/orders/${orderId}`)
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Order Detail</h1>
      <p className="mt-1 text-sm text-gray-500">ID: {order.id}</p>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="font-semibold text-gray-900 mb-3">Payment Info</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-gray-500">Product</dt>
              <dd className="font-medium">{order.product_type === 'ebook' ? 'E-Book' : 'Hardcover'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Amount</dt>
              <dd className="font-medium">₹{(order.amount_paise / 100).toFixed(0)} {order.currency}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Status</dt>
              <dd><Badge variant={order.payment_status === 'paid' ? 'success' : 'default'}>{order.payment_status}</Badge></dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Razorpay Order</dt>
              <dd className="font-mono text-xs">{order.provider_order_id || '—'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Payment ID</dt>
              <dd className="font-mono text-xs">{order.provider_payment_id || '—'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Paid At</dt>
              <dd>{order.paid_at ? new Date(order.paid_at).toLocaleString('en-IN') : '—'}</dd>
            </div>
          </dl>
        </Card>

        <Card>
          <h2 className="font-semibold text-gray-900 mb-3">Fulfilment</h2>
          <form action={updateFulfilment} className="space-y-3">
            <div>
              <label htmlFor="fulfilment_status" className="block text-sm font-medium text-gray-700">Status</label>
              <select
                id="fulfilment_status"
                name="fulfilment_status"
                defaultValue={order.fulfilment_status}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              >
                <option value="none">None</option>
                <option value="queued">Queued</option>
                <option value="submitted_to_vendor">Submitted to Vendor</option>
                <option value="accepted_by_vendor">Accepted by Vendor</option>
                <option value="printing">Printing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="vendor_failed">Vendor Failed</option>
              </select>
            </div>
            <div>
              <label htmlFor="vendor_name" className="block text-sm font-medium text-gray-700">Vendor Name</label>
              <Input id="vendor_name" name="vendor_name" defaultValue={order.vendor_name || ''} className="mt-1" />
            </div>
            <div>
              <label htmlFor="vendor_job_id" className="block text-sm font-medium text-gray-700">Vendor Job ID</label>
              <Input id="vendor_job_id" name="vendor_job_id" defaultValue={order.vendor_job_id || ''} className="mt-1" />
            </div>
            <div>
              <label htmlFor="tracking_number" className="block text-sm font-medium text-gray-700">Tracking Number</label>
              <Input id="tracking_number" name="tracking_number" defaultValue={order.tracking_number || ''} className="mt-1" />
            </div>
            <Button type="submit" size="sm">Update Fulfilment</Button>
          </form>
        </Card>
      </div>
    </div>
  )
}
