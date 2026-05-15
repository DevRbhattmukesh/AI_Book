'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Menu, X, BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

interface HeaderProps {
  user?: { email: string; full_name?: string } | null
}

export function Header({ user }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const router = useRouter()

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.refresh()
  }

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/home" className="flex items-center gap-2">
          <BookOpen className="h-7 w-7 text-primary-600" />
          <span className="text-xl font-bold text-gray-900">StorySnap</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-6 md:flex">
          <Link href="/home" className="text-sm text-gray-600 hover:text-gray-900">
            Home
          </Link>
          <Link href="/home#how-it-works" className="text-sm text-gray-600 hover:text-gray-900">
            How it Works
          </Link>
          <Link href="/home#pricing" className="text-sm text-gray-600 hover:text-gray-900">
            Pricing
          </Link>
          {user ? (
            <div className="flex items-center gap-3">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm">My Books</Button>
              </Link>
              <Button variant="secondary" size="sm" onClick={handleSignOut}>
                Sign Out
              </Button>
            </div>
          ) : (
            <Link href="/login">
              <Button size="sm">Sign In</Button>
            </Link>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          className="md:hidden p-2"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="border-t border-gray-100 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <Link href="/home" className="py-2 text-sm text-gray-600" onClick={() => setMobileMenuOpen(false)}>
              Home
            </Link>
            <Link href="/home#how-it-works" className="py-2 text-sm text-gray-600" onClick={() => setMobileMenuOpen(false)}>
              How it Works
            </Link>
            <Link href="/home#pricing" className="py-2 text-sm text-gray-600" onClick={() => setMobileMenuOpen(false)}>
              Pricing
            </Link>
            {user ? (
              <>
                <Link href="/dashboard" className="py-2 text-sm text-gray-600" onClick={() => setMobileMenuOpen(false)}>
                  My Books
                </Link>
                <button onClick={handleSignOut} className="py-2 text-left text-sm text-gray-600">
                  Sign Out
                </button>
              </>
            ) : (
              <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                <Button className="w-full">Sign In</Button>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
