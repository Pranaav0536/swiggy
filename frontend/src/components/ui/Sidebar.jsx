import { X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

export function Sidebar({
  items = [],
  header,
  footer,
  isOpen = false,
  onClose,
  variant = 'light',
}) {
  const { pathname } = useLocation()
  const isDark = variant === 'dark'

  const navContent = (
    <div
      className={`flex h-full flex-col justify-between ${
        isDark ? 'bg-[#0F2F28] text-white' : 'border-r border-gray-100 bg-white text-[#0F2F28]'
      }`}
    >
      <div>
        {header && <div className="px-4 py-5">{header}</div>}
        <nav className="space-y-1 px-3 py-2">
          {items.map((item) => {
            const Icon = item.icon
            const active = pathname === item.to
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#FC8019] text-white shadow-xs'
                    : isDark
                      ? 'text-gray-200 hover:bg-white/10'
                      : 'text-gray-600 hover:bg-[#FFE9D6]/40 hover:text-[#0F2F28]'
                }`}
              >
                {Icon && <Icon className="h-4 w-4 shrink-0" />}
                <span>{item.label}</span>
                {item.badge && (
                  <span
                    className={`ml-auto rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      active
                        ? 'bg-white/20 text-white'
                        : isDark
                          ? 'bg-white/10 text-[#DDF4E8]'
                          : 'bg-[#DDF4E8] text-[#1E9E63]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>
      </div>
      {footer && (
        <div
          className={`border-t p-4 ${isDark ? 'border-white/10' : 'border-gray-100'}`}
        >
          {footer}
        </div>
      )}
    </div>
  )

  return (
    <>
      <aside className="hidden w-64 shrink-0 lg:block">{navContent}</aside>

      {isOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0F2F28]/45 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-72 max-w-[80vw]">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sidebar"
              className="absolute top-4 right-4 rounded-lg p-1.5 text-gray-400 hover:bg-black/10"
            >
              <X className="h-5 w-5" />
            </button>
            {navContent}
          </aside>
        </div>
      )}
    </>
  )
}
