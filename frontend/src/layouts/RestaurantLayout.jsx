import { useState } from 'react'
import {
  AlertTriangle,
  BarChart3,
  CheckSquare,
  LayoutDashboard,
  MessageSquare,
  Store,
} from 'lucide-react'
import { Outlet } from 'react-router-dom'
import { Navbar, Sidebar, StatusBadge } from '../components/ui'

const RESTAURANT_NAV = [
  { label: 'Overview', to: '/restaurant', icon: LayoutDashboard },
  { label: 'Complaints', to: '/restaurant/complaints', icon: MessageSquare, badge: 'New' },
  { label: 'Recurring Alerts', to: '/restaurant/alerts', icon: AlertTriangle },
  { label: 'Corrective Actions', to: '/restaurant/actions', icon: CheckSquare },
  { label: 'Improvement Trends', to: '/restaurant/trends', icon: BarChart3 },
]

export function RestaurantLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex min-h-screen flex-col bg-gray-50/60 text-[#0F2F28]">
      <Navbar
        title="FoodTrust Partner"
        subtitle="Restaurant Portal"
        onMenuToggle={() => setSidebarOpen(true)}
        rightContent={<StatusBadge status="verified" label="Partner Active" />}
      />

      <div className="mx-auto flex w-full max-w-7xl flex-1">
        <Sidebar
          items={RESTAURANT_NAV}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          header={
            <div className="rounded-2xl bg-[#DDF4E8]/60 p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1E9E63]">
                <Store className="h-3.5 w-3.5" />
                Partner Kitchen
              </div>
              <p className="mt-1 text-sm font-bold text-[#0F2F28]">Campus Kitchen Portal</p>
              <p className="text-xs text-gray-500">Quality &amp; Improvement Hub</p>
            </div>
          }
          footer={
            <p className="text-xs text-gray-500">
              Only your restaurant&apos;s verified records and feedback are shown here.
            </p>
          }
        />

        <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
          {children || <Outlet />}
        </main>
      </div>
    </div>
  )
}
