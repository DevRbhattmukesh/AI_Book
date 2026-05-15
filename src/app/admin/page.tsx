import { Card } from '@/components/ui/card'
import { createAdminClient } from '@/lib/supabase/admin'
import { BookOpen, ShoppingCart, Users, AlertCircle } from 'lucide-react'

export default async function AdminDashboardPage() {
  const supabase = createAdminClient()

  const [booksRes, ordersRes, usersRes, jobsRes] = await Promise.all([
    supabase.from('books').select('*', { count: 'exact', head: true }),
    supabase.from('orders').select('*', { count: 'exact', head: true }),
    supabase.from('users').select('*', { count: 'exact', head: true }),
    supabase
      .from('generation_jobs')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'failed'),
  ])

  const totalBooks = booksRes.count ?? 0
  const totalOrders = ordersRes.count ?? 0
  const totalUsers = usersRes.count ?? 0
  const failedJobs = jobsRes.count ?? 0

  const stats = [
    { label: 'Total Books', value: totalBooks, icon: BookOpen },
    { label: 'Total Orders', value: totalOrders, icon: ShoppingCart },
    { label: 'Total Users', value: totalUsers, icon: Users },
    { label: 'Failed Jobs', value: failedJobs, icon: AlertCircle },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100">
                <stat.icon className="h-5 w-5 text-primary-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-xs text-gray-500">{stat.label}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
