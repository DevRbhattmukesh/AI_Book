import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { getOptionalUser } from '@/lib/auth/guard'

export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  let user = null
  try {
    const authUser = await getOptionalUser()
    user = authUser ? { email: authUser.email! } : null
  } catch {
    // Supabase not configured yet — render as logged out
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header user={user} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  )
}
