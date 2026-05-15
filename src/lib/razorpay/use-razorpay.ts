'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance
  }
}

interface RazorpayOptions {
  key: string
  amount: number
  currency: string
  name: string
  description: string
  order_id: string
  prefill?: { email?: string; name?: string }
  theme?: { color?: string }
  handler: (response: RazorpayResponse) => void
  modal?: { ondismiss?: () => void }
}

interface RazorpayResponse {
  razorpay_payment_id: string
  razorpay_order_id: string
  razorpay_signature: string
}

interface RazorpayInstance {
  open: () => void
  close: () => void
}

const CHECKOUT_SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js'

export function useRazorpay() {
  const [isLoaded, setIsLoaded] = useState(false)
  const loadingRef = useRef(false)

  useEffect(() => {
    if (typeof window !== 'undefined' && window.Razorpay) {
      setIsLoaded(true)
    }
  }, [])

  const loadScript = useCallback((): Promise<void> => {
    if (typeof window !== 'undefined' && window.Razorpay) {
      setIsLoaded(true)
      return Promise.resolve()
    }

    if (loadingRef.current) {
      return new Promise((resolve) => {
        const check = setInterval(() => {
          if (window.Razorpay) {
            clearInterval(check)
            setIsLoaded(true)
            resolve()
          }
        }, 100)
      })
    }

    loadingRef.current = true

    return new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = CHECKOUT_SCRIPT_URL
      script.async = true
      script.onload = () => {
        setIsLoaded(true)
        loadingRef.current = false
        resolve()
      }
      script.onerror = () => {
        loadingRef.current = false
        reject(new Error('Failed to load Razorpay checkout script'))
      }
      document.body.appendChild(script)
    })
  }, [])

  const openCheckout = useCallback(async (options: RazorpayOptions) => {
    await loadScript()
    const rzp = new window.Razorpay(options)
    rzp.open()
  }, [loadScript])

  return { isLoaded, loadScript, openCheckout }
}

export type { RazorpayOptions, RazorpayResponse }
