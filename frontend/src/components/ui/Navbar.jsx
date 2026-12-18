import { Menu, ShieldCheck } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

const ROLE_LINKS = [
  { label: 'Student', to: '/student' },
  { label: 'Research', to: '/research' },
  { label: 'Restaurant', to: '/restaurant' },
  { label: 'Admin', to: '/admin' },
  { label: 'UI System', to: '/design-system' },
]

export function Navbar({
  title = 'FoodTrust',
  subtitle = 'by Swiggy',
  onMenuToggle,
  rightContent,
  dark = false,
}) {
  const { pathname } = useLocation()

  return (
    <header
      className={`sticky top-0 z-30 border-b ${
        dark
          ? 'border-[#1a493e] bg-[#0F2F28] text-white'
          : 'border-gray-100 bg-white/95 text-[#0F2F28] backdrop-blur-xs'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          {onMenuToggle && (
            <button
              type="button"
              onClick={onMenuToggle}
              aria-label="Toggle navigation menu"
              className={`rounded-xl p-2 lg:hidden ${
                dark ? 'hover:bg-white/10' : 'hover:bg-gray-100'
              }`}
            >
              <Menu className="h-5 w-5" />
            </button>
          )}
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FC8019] text-white shadow-xs">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <span className="text-base font-bold tracking-tight">{title}</span>
              <span
                className={`ml-1.5 text-xs font-medium ${
                  dark ? 'text-[#DDF4E8]' : 'text-[#1E9E63]'
                }`}
              >
                {subtitle}
              </span>
            </div>
          </Link>
        </div>

        <nav className="hidden items-center gap-1 md:flex">
          {ROLE_LINKS.map((item) => {
            const active = pathname === item.to || pathname.startsWith(`${item.to}/`)
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`rounded-xl px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#FC8019] text-white'
                    : dark
                      ? 'text-gray-200 hover:bg-white/10'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-[#0F2F28]'
                }`}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">{rightContent}</div>
      </div>
    </header>
  )
}
