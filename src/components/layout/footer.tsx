import Link from 'next/link'
import { BookOpen } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t border-gray-100 bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary-600" />
            <span className="text-sm font-semibold text-gray-900">StorySnap</span>
          </div>

          <div className="flex gap-6 text-xs text-gray-500">
            <Link href="/privacy" className="hover:text-gray-700">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-gray-700">
              Terms of Service
            </Link>
            <Link href="/refund" className="hover:text-gray-700">
              Refund Policy
            </Link>
          </div>

          <p className="text-xs text-gray-400">
            &copy; {new Date().getFullYear()} StorySnap. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
