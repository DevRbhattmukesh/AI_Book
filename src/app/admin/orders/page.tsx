import { createAdminClient } from '@/lib/supabase/admin'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'

interface OrderRow {
  id: string
  book_id: string
  user_id: string
  product_type: string
  amount_paise: number
  payment_status: string
  fulfilment_status: string
  paid_at: string | null
  created_at: string
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; fulfilment?: string }>
}) {
  const { status, fulfilment } = await searchParams
  const supabase = createAdminClient()

  let query = supabase
    .from('orders')
    .select('id, book_id, user_id, product_type, amount_paise, payment_status, fulfilment_status, paid_at, created_at')
    .order('created_at', { ascending: false })
    .limit(50)

  if (status) {
    query = query.eq('payment_status', status)
  }
  if (fulfilment) {
    query = query.eq('fulfilment_status', fulfilment)
  }

  const { data: orders } = await query as { data: OrderRow[] | null }

  const paymentBadgeVariant = (s: string) => {
    switch (s) {
      case 'paid': return 'success'
      case 'failed': return 'error'
      case 'refunded': return 'warning'
      default: return 'default'
    }
  }

  const fulfilmentBadgeVariant = (s: string) => {
    switch (s) {
      case 'delivered': return 'success'
      case 'vendor_failed': return 'error'
      case 'shipped': return 'info'
      default: return 'default'
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Orders</h1>

      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        <Link href="/admin/orders" className="rounded-lg border px-3 py-1 hover:bg-gray-100">All</Link>
        <Link href="/admin/orders?status=paid" className="rounded-lg border px-3 py-1 hover:bg-gray-100">Paid</Link>
        <Link href="/admin/orders?status=pending" className="rounded-lg border px-3 py-1 hover:bg-gray-100">Pending</Link>
        <Link href="/admin/orders?status=failed" className="rounded-lg border px-3 py-1 hover:bg-gray-100">Failed</Link>
        <Link href="/admin/orders?fulfilment=queued" className="rounded-lg border px-3 py-1 hover:bg-gray-100">Queued Print</Link>
        <Link href="/admin/orders?fulfilment=shipped" className="rounded-lg border px-3 py-1 hover:bg-gray-100">Shipped</Link>
      </div>

      <div className="mt-6 space-y-3">
        {orders?.map((order) => (
          <Link key={order.id} href={`/admin/orders/${order.id}`}>
            <Card className="flex items-center justify-between hover:shadow-md transition-shadow">
              <div>
                <p className="font-medium text-gray-900">
                  {order.product_type === 'ebook' ? 'E-Book' : 'Hardcover'} &middot; ₹{(order.amount_paise / 100).toFixed(0)}
                </p>
                <p className="mt-0.5 text-xs text-gray-500">
                  Order {order.id.slice(0, 8)}… &middot; {new Date(order.created_at).toLocaleDateString('en-IN')}
                </p>
              </div>
              <div className="flex gap-2">
                <Badge variant={paymentBadgeVariant(order.payment_status) as 'default' | 'success' | 'warning' | 'error'}>
                  {order.payment_status}
                </Badge>
                {order.fulfilment_status !== 'none' && (
                  <Badge variant={fulfilmentBadgeVariant(order.fulfilment_status) as 'default' | 'success' | 'warning' | 'error' | 'info'}>
                    {order.fulfilment_status.replace(/_/g, ' ')}
                  </Badge>
                )}
              </div>
            </Card>
          </Link>
        ))}

        {(!orders || orders.length === 0) && (
          <p className="text-center text-sm text-gray-500 py-8">No orders found.</p>
        )}
      </div>
    </div>
  )
}
