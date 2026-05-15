'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { PRICING } from '@/lib/constants'
import { SITE_NAME } from '@/lib/constants'
import { useRazorpay } from '@/lib/razorpay/use-razorpay'
import { ShoppingCart } from 'lucide-react'

interface PurchaseButtonsProps {
  bookId: string
  bookName: string
  userEmail: string
}

export function PurchaseButtons({ bookId, bookName, userEmail }: PurchaseButtonsProps) {
  const [loading, setLoading] = useState<'ebook' | 'hardcover' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { openCheckout } = useRazorpay()
  const router = useRouter()

  const handlePurchase = useCallback(async (productType: 'ebook' | 'hardcover') => {
    setLoading(productType)
    setError(null)

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId, productType }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to create order')
      }

      const { orderId, razorpayOrderId, amount, currency, keyId } = await res.json()

      await openCheckout({
        key: keyId,
        amount,
        currency,
        name: SITE_NAME,
        description: `${PRICING[productType].label} - ${bookName}`,
        order_id: razorpayOrderId,
        prefill: { email: userEmail },
        theme: { color: '#c2410c' },
        handler: async (response) => {
          try {
            const verifyRes = await fetch('/api/orders/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                orderId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            })

            if (verifyRes.ok) {
              router.push('/orders')
            } else {
              setError('Payment verification failed. Contact support if charged.')
            }
          } catch {
            setError('Verification failed. If you were charged, please contact support.')
          } finally {
            setLoading(null)
          }
        },
        modal: {
          ondismiss: () => {
            setLoading(null)
          },
        },
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setLoading(null)
    }
  }, [bookId, bookName, userEmail, openCheckout, router])

  return (
    <div className="space-y-3">
      <h3 className="font-semibold text-gray-900">Get Your Book</h3>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Button
          onClick={() => handlePurchase('ebook')}
          disabled={loading !== null}
          className="gap-2"
        >
          <ShoppingCart className="h-4 w-4" />
          {loading === 'ebook' ? 'Processing…' : `E-Book (PDF) — ${PRICING.ebook.display}`}
        </Button>
        <Button
          variant="secondary"
          onClick={() => handlePurchase('hardcover')}
          disabled={loading !== null}
          className="gap-2"
        >
          <ShoppingCart className="h-4 w-4" />
          {loading === 'hardcover' ? 'Processing…' : `Hardcover — ${PRICING.hardcover.display}`}
        </Button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  )
}
