import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { requireAuth } from '@/lib/auth/guard'

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await requireAuth()

  return (
    <div className="flex min-h-screen flex-col">
      <Header user={{ email: user.email! }} />
      <main className="flex-1 bg-gray-50">{children}</main>
      <Footer />
    </div>
  )
}
