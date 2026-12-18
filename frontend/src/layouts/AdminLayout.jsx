import { useState } from 'react'
import {
  Activity,
  ClipboardCheck,
  FileSearch,
  History,
  Layers,
  Shield,
} from 'lucide-react'
import { Outlet } from 'react-router-dom'
import { Navbar, Sidebar, StatusBadge } from '../components/ui'

const ADMIN_NAV = [
  { label: 'Review Queue', to: '/admin', icon: ClipboardCheck },
  { label: 'Verification Records', to: '/admin/verifications', icon: Shield },
  { label: 'Corrective Reviews', to: '/admin/corrective-actions', icon: FileSearch },
  { label: 'Audit History', to: '/admin/audit', icon: History },
  { label: 'Pilot Analytics', to: '/admin/analytics', icon: Activity },
  { label: 'MCP Adapter', to: '/admin/mcp', icon: Layers },
]

export function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex min-h-screen flex-col bg-gray-50/70 text-[#0F2F28]">
      <Navbar
        title="FoodTrust Governance"
        subtitle="Swiggy Admin"
        dark
        onMenuToggle={() => setSidebarOpen(true)}
        rightContent={<StatusBadge status="in_review" label="Human Review Mode" />}
      />

      <div className="mx-auto flex w-full max-w-7xl flex-1">
        <Sidebar
          variant="dark"
          items={ADMIN_NAV}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          header={
            <div className="rounded-2xl bg-white/10 p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#DDF4E8]">
                <Shield className="h-3.5 w-3.5" />
                Quality Governance
              </div>
              <p className="mt-1 text-sm font-bold text-white">Swiggy Review Desk</p>
              <p className="text-xs text-gray-300">Evidence-first moderation</p>
            </div>
          }
          footer={
            <p className="text-xs text-gray-300">
              AI signals assist triage; human review is mandatory before adverse action.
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
