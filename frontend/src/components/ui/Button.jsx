import { Loader2 } from 'lucide-react'

const VARIANTS = {
  primary: 'bg-[#FC8019] text-white hover:bg-[#e57112] focus:ring-[#FC8019]/40 shadow-xs',
  secondary: 'bg-[#0F2F28] text-white hover:bg-[#164238] focus:ring-[#0F2F28]/30 shadow-xs',
  success: 'bg-[#1E9E63] text-white hover:bg-[#178552] focus:ring-[#1E9E63]/40 shadow-xs',
  outline:
    'border border-gray-200 bg-white text-[#0F2F28] hover:bg-gray-50 focus:ring-gray-200',
  ghost: 'bg-transparent text-[#0F2F28] hover:bg-gray-100 focus:ring-gray-200',
  danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500/40 shadow-xs',
}

const SIZES = {
  sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
  md: 'px-4 py-2 text-sm rounded-xl gap-2',
  lg: 'px-5 py-2.5 text-base rounded-xl gap-2',
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon: Icon,
  className = '',
  type = 'button',
  ...props
}) {
  const variantClass = VARIANTS[variant] || VARIANTS.primary
  const sizeClass = SIZES[size] || SIZES.md

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-semibold transition-all focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-55 ${variantClass} ${sizeClass} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : Icon ? (
        <Icon className="h-4 w-4 shrink-0" />
      ) : null}
      {children}
    </button>
  )
}
