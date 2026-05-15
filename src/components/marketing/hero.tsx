import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Sparkles, Upload, BookOpen } from 'lucide-react'

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-primary-50 to-white px-4 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl text-center">
        <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
          Your Child as the{' '}
          <span className="text-primary-600">Hero</span>
          <br />
          of Their Own Storybook
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600">
          Upload a few photos of your child, pick a magical story, and we&apos;ll create
          a beautifully illustrated personalized book with your child as the star.
        </p>

        <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <Link href="/create">
            <Button size="lg" className="gap-2">
              <Sparkles className="h-5 w-5" />
              Create My AI Book
            </Button>
          </Link>
          <a href="#demo">
            <Button variant="secondary" size="lg">
              See Demo Book
            </Button>
          </a>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div className="flex flex-col items-center gap-2 rounded-xl bg-white p-6 shadow-sm">
            <Upload className="h-8 w-8 text-primary-500" />
            <h3 className="font-semibold text-gray-900">Upload Photos</h3>
            <p className="text-sm text-gray-500">5-10 photos of your child</p>
          </div>
          <div className="flex flex-col items-center gap-2 rounded-xl bg-white p-6 shadow-sm">
            <Sparkles className="h-8 w-8 text-primary-500" />
            <h3 className="font-semibold text-gray-900">AI Magic</h3>
            <p className="text-sm text-gray-500">We create personalized illustrations</p>
          </div>
          <div className="flex flex-col items-center gap-2 rounded-xl bg-white p-6 shadow-sm">
            <BookOpen className="h-8 w-8 text-primary-500" />
            <h3 className="font-semibold text-gray-900">Get Your Book</h3>
            <p className="text-sm text-gray-500">Digital PDF or printed hardcover</p>
          </div>
        </div>
      </div>
    </section>
  )
}
