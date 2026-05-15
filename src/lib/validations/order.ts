import { z } from 'zod'

export const createOrderSchema = z.object({
  bookId: z.string().uuid(),
  productType: z.enum(['ebook', 'hardcover']),
})

export const verifyPaymentSchema = z.object({
  orderId: z.string().uuid(),
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
})
