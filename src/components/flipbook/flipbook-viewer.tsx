'use client'

import { useRef, useState, useCallback } from 'react'
import HTMLFlipBook from 'react-pageflip'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface FlipbookPage {
  pageNumber: number
  text: string
  bgColor: string
  imageUrl?: string
}

interface FlipbookViewerProps {
  pages: FlipbookPage[]
  width?: number
  height?: number
}

function PageContent({ page }: { page: FlipbookPage }) {
  if (page.imageUrl) {
    return (
      <div className="relative h-full w-full">
        <img
          src={page.imageUrl}
          alt={page.text || `Page ${page.pageNumber}`}
          className="h-full w-full object-cover"
        />
        {page.text && (
          <p className="absolute bottom-0 w-full bg-black/40 p-3 text-center text-sm font-medium text-white sm:text-base">
            {page.text}
          </p>
        )}
      </div>
    )
  }

  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center p-6 sm:p-8"
      style={{ backgroundColor: page.bgColor }}
    >
      <div className="flex flex-1 items-center justify-center">
        <div className="h-32 w-32 rounded-2xl bg-white/30 sm:h-40 sm:w-40" />
      </div>
      <p className="mt-4 text-center text-sm font-medium text-gray-800 sm:text-base">
        {page.text}
      </p>
      <span className="mt-2 text-xs text-gray-500">Page {page.pageNumber}</span>
    </div>
  )
}

export function FlipbookViewer({ pages, width = 300, height = 400 }: FlipbookViewerProps) {
  const bookRef = useRef<any>(null)
  const [currentPage, setCurrentPage] = useState(0)

  const onFlip = useCallback((e: any) => {
    setCurrentPage(e.data)
  }, [])

  const goNext = () => bookRef.current?.pageFlip()?.flipNext()
  const goPrev = () => bookRef.current?.pageFlip()?.flipPrev()

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative">
        {/* @ts-expect-error react-pageflip types */}
        <HTMLFlipBook
          ref={bookRef}
          width={width}
          height={height}
          size="stretch"
          minWidth={250}
          maxWidth={500}
          minHeight={350}
          maxHeight={600}
          drawShadow={true}
          flippingTime={600}
          useMouseEvents={true}
          onFlip={onFlip}
          className="shadow-xl rounded-lg"
          showCover={true}
          mobileScrollSupport={true}
        >
          {pages.map((page) => (
            <div key={page.pageNumber} className="rounded-lg overflow-hidden">
              <PageContent page={page} />
            </div>
          ))}
        </HTMLFlipBook>
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={goPrev}
          disabled={currentPage === 0}
          className="rounded-full p-2 text-gray-600 hover:bg-gray-100 disabled:opacity-30"
          aria-label="Previous page"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <span className="text-sm text-gray-500">
          {currentPage + 1} / {pages.length}
        </span>
        <button
          onClick={goNext}
          disabled={currentPage >= pages.length - 1}
          className="rounded-full p-2 text-gray-600 hover:bg-gray-100 disabled:opacity-30"
          aria-label="Next page"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  )
}
