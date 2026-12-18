import { Loader2 } from 'lucide-react'

export function LoadingSpinner({ size = 'md', label, className = '' }) {
  const sizes = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-10 w-10',
  }

  return (
    <div className={`flex flex-col items-center justify-center gap-2 ${className}`}>
      <Loader2 className={`animate-spin text-[#FC8019] ${sizes[size] || sizes.md}`} />
      {label && <span className="text-sm font-medium text-gray-500">{label}</span>}
    </div>
  )
}

export function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-2xl border border-gray-100 bg-white p-5">
      <div className="h-36 w-full rounded-xl bg-gray-100" />
      <div className="mt-4 h-4 w-2/3 rounded bg-gray-100" />
      <div className="mt-2 h-3 w-1/2 rounded bg-gray-100" />
      <div className="mt-4 flex gap-2">
        <div className="h-6 w-20 rounded-full bg-gray-100" />
        <div className="h-6 w-16 rounded-full bg-gray-100" />
      </div>
    </div>
  )
}
