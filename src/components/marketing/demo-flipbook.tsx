'use client'

import { FlipbookViewer } from '@/components/flipbook/flipbook-viewer'

const DEMO_PAGES = [
  { pageNumber: 1, text: 'Once upon a time, there was a brave little hero.', bgColor: '#FEF3C7' },
  { pageNumber: 2, text: 'She loved adventures more than anything.', bgColor: '#DBEAFE' },
  { pageNumber: 3, text: 'One day, she found a tiny dragon egg.', bgColor: '#D1FAE5' },
  { pageNumber: 4, text: 'The egg cracked… and out came a smiling dragon!', bgColor: '#FCE7F3' },
  { pageNumber: 5, text: 'They became best friends instantly.', bgColor: '#FEF3C7' },
  { pageNumber: 6, text: 'Soon, the dragon grew big enough to fly.', bgColor: '#E0E7FF' },
  { pageNumber: 7, text: '"Let\'s explore the sky!" she said happily.', bgColor: '#CFFAFE' },
  { pageNumber: 8, text: 'They flew over castles and shining rivers.', bgColor: '#FDE68A' },
  { pageNumber: 9, text: 'They raced through clouds and laughed together.', bgColor: '#DBEAFE' },
  { pageNumber: 10, text: 'One day, they saw a lost baby bird.', bgColor: '#D1FAE5' },
  { pageNumber: 11, text: 'Together, they helped it find its home.', bgColor: '#FCE7F3' },
  { pageNumber: 12, text: 'The bird chirped happily and flew away.', bgColor: '#FEF3C7' },
  { pageNumber: 13, text: 'She smiled, feeling proud and kind.', bgColor: '#E0E7FF' },
  { pageNumber: 14, text: 'As the sun set, they flew back home.', bgColor: '#FDE68A' },
  { pageNumber: 15, text: 'And their magical adventures had just begun.', bgColor: '#CFFAFE' },
]

export function DemoFlipbook() {
  return (
    <section id="demo" className="bg-gray-50 px-4 py-16 sm:py-24">
      <div className="mx-auto max-w-4xl text-center">
        <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">
          Preview a Sample Book
        </h2>
        <p className="mt-4 text-gray-600">
          Flip through a demo to see what your child&apos;s personalized book will look like.
          Each page features custom AI-generated illustrations of your child.
        </p>

        <div className="mt-10 flex justify-center">
          <FlipbookViewer pages={DEMO_PAGES} width={300} height={400} />
        </div>

        <p className="mt-6 text-sm text-gray-500">
          This is a text-only preview. The final book includes beautiful AI-generated illustrations
          featuring your child on every page.
        </p>
      </div>
    </section>
  )
}
