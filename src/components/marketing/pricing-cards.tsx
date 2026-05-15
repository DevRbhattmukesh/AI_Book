import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Check, Download, Truck } from 'lucide-react'

export function PricingCards() {
  return (
    <section id="pricing" className="px-4 py-16 sm:py-24">
      <div className="mx-auto max-w-4xl text-center">
        <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">
          Simple, Transparent Pricing
        </h2>
        <p className="mt-4 text-gray-600">
          Choose the format that works best for your family.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {/* E-Book */}
          <Card className="flex flex-col items-center text-center" padding="lg">
            <Download className="h-10 w-10 text-accent-500" />
            <h3 className="mt-4 text-xl font-bold text-gray-900">E-Book (PDF)</h3>
            <p className="mt-1 text-3xl font-bold text-gray-900">
              ₹350
            </p>
            <ul className="mt-6 space-y-3 text-left text-sm text-gray-600">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-500" />
                15-page personalized storybook
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-500" />
                High-quality PDF download
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-500" />
                AI illustrations of your child
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-500" />
                Instant delivery after payment
              </li>
            </ul>
            <Link href="/create" className="mt-8 w-full">
              <Button className="w-full" variant="secondary">Get E-Book</Button>
            </Link>
          </Card>

          {/* Hardcover */}
          <Card className="relative flex flex-col items-center text-center ring-2 ring-primary-500" padding="lg">
            <span className="absolute -top-3 rounded-full bg-primary-600 px-3 py-1 text-xs font-medium text-white">
              Popular
            </span>
            <Truck className="h-10 w-10 text-primary-500" />
            <h3 className="mt-4 text-xl font-bold text-gray-900">Hardcover Book</h3>
            <p className="mt-1 text-3xl font-bold text-gray-900">
              ₹550
            </p>
            <ul className="mt-6 space-y-3 text-left text-sm text-gray-600">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-500" />
                Everything in E-Book
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-500" />
                Premium hardcover printing
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-500" />
                Delivered to your doorstep
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-500" />
                Perfect keepsake gift
              </li>
            </ul>
            <Link href="/create" className="mt-8 w-full">
              <Button className="w-full">Get Hardcover</Button>
            </Link>
          </Card>
        </div>
      </div>
    </section>
  )
}
