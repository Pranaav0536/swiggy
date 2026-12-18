import { useState } from 'react'
import { MapPin, Search, ShieldCheck, ClipboardList, BookOpen } from 'lucide-react'
import { Link, Outlet } from 'react-router-dom'
import { Navbar, Sidebar } from '../components/ui'

const STUDENT_NAV = [
  { label: 'Discover Restaurants', to: '/student', icon: Search },
  { label: 'Track Complaints', to: '/student/complaints', icon: ClipboardList },
  { label: 'Campus Research', to: '/research', icon: BookOpen },
]

export function StudentLayout({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-white text-[#0F2F28]">
      <Navbar
        title="FoodTrust"
        subtitle="Student Edition"
        onMenuToggle={() => setMobileMenuOpen(true)}
        rightContent={
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full bg-[#FFE9D6] px-3 py-1 text-xs font-semibold text-[#FC8019] sm:inline-flex">
              <MapPin className="h-3.5 w-3.5" />
              Campus Zone
            </span>
            <Link
              to="/student/complaints"
              className="rounded-xl border border-gray-200 px-3 py-1.5 text-xs font-semibold text-[#0F2F28] transition-colors hover:bg-gray-50"
            >
              My Reports
            </Link>
          </div>
        }
      />

      {mobileMenuOpen && (
        <div className="lg:hidden">
          <Sidebar
            items={STUDENT_NAV}
            isOpen={mobileMenuOpen}
            onClose={() => setMobileMenuOpen(false)}
            header={
              <div className="flex items-center gap-2 text-sm font-bold text-[#0F2F28]">
                <ShieldCheck className="h-4 w-4 text-[#FC8019]" />
                Student Navigation
              </div>
            }
          />
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {children || <Outlet />}
      </main>

      <footer className="mt-12 border-t border-gray-100 bg-gray-50/50 py-6 text-center text-xs text-gray-500">
        FoodTrust — Affordable food. Informed choices. Better standards.
      </footer>
    </div>
  )
}
