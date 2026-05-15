import { requireAuth } from '@/lib/auth/guard'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ShoppingCart, Download } from 'lucide-react'
import Link from 'next/link'

interface OrderRow {
  id: string
  book_id: string
  product_type: 'ebook' | 'hardcover'
  amount_paise: number
  payment_status: string
  fulfilment_status: string
  paid_at: string | null
  created_at: string
  book_name: string | null
}

export default async function OrdersPage() {
  await requireAuth()
  const supabase = await createServerSupabaseClient()

  const { data: orders } = await supabase
    .from('orders')
    .select('id, book_id, product_type, amount_paise, payment_status, fulfilment_status, paid_at, created_at')
    .order('created_at', { ascending: false }) as { data: Omit<OrderRow, 'book_name'>[] | null }

  const bookIds = Array.from(new Set(orders?.map((o) => o.book_id) || []))
  let bookNames: Record<string, string> = {}

  if (bookIds.length > 0) {
    const { data: books } = await supabase
      .from('books')
      .select('id, draft_name, child_name')
      .in('id', bookIds) as { data: { id: string; draft_name: string | null; child_name: string | null }[] | null }

    if (books) {
      bookNames = Object.fromEntries(
        books.map((b) => [b.id, b.draft_name || (b.child_name ? `${b.child_name}'s Book` : 'My Book')])
      )
    }
  }

  const paymentBadgeVariant = (status: string) => {
    switch (status) {
      case 'paid': return 'success'
      case 'failed': return 'error'
      case 'refunded': return 'warning'
      default: return 'default'
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900">Order History</h1>

      {orders && orders.length > 0 ? (
        <div className="mt-6 space-y-4">
          {orders.map((order) => (
            <Card key={order.id} className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="truncate font-medium text-gray-900">
                    {bookNames[order.book_id] || 'Book'}
                  </h3>
                  <Badge variant={paymentBadgeVariant(order.payment_status) as 'default' | 'success' | 'warning' | 'error'}>
                    {order.payment_status}
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-gray-500">
                  {order.product_type === 'ebook' ? 'E-Book (PDF)' : 'Hardcover'} &middot; ₹{(order.amount_paise / 100).toFixed(0)}
                </p>
                <p className="mt-0.5 text-xs text-gray-400">
                  {order.paid_at
                    ? `Paid on ${new Date(order.paid_at).toLocaleDateString('en-IN')}`
                    : `Created ${new Date(order.created_at).toLocaleDateString('en-IN')}`}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                {order.payment_status === 'paid' && order.product_type === 'ebook' && (
                  <DownloadButton orderId={order.id} />
                )}
                <Link href={`/book/${order.book_id}`}>
                  <Button variant="ghost" size="sm">View</Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="mt-6 text-center" padding="lg">
          <ShoppingCart className="mx-auto h-12 w-12 text-gray-300" />
          <h3 className="mt-4 font-medium text-gray-900">No orders yet</h3>
          <p className="mt-1 text-sm text-gray-500">
            Your purchases will appear here.
          </p>
        </Card>
      )}
    </div>
  )
}

function DownloadButton({ orderId }: { orderId: string }) {
  return (
    <form action={`/api/orders/${orderId}/download`} method="GET">
      <Button type="submit" variant="secondary" size="sm" className="gap-1.5">
        <Download className="h-3.5 w-3.5" />
        PDF
      </Button>
    </form>
  )
}
