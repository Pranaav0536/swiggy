import { AlertCircle, CheckCircle2, Info, ShieldAlert, X } from 'lucide-react'

const VARIANTS = {
  info: {
    container: 'border-[#0F2F28]/15 bg-[#DCEEFF] text-[#0F2F28]',
    icon: Info,
  },
  success: {
    container: 'border-[#1E9E63]/20 bg-[#DDF4E8] text-[#0F2F28]',
    icon: CheckCircle2,
  },
  warning: {
    container: 'border-[#FC8019]/25 bg-[#FFE9D6] text-[#0F2F28]',
    icon: ShieldAlert,
  },
  error: {
    container: 'border-red-200 bg-red-50 text-red-900',
    icon: AlertCircle,
  },
}

export function Notification({
  type = 'info',
  title,
  message,
  onDismiss,
  className = '',
}) {
  const config = VARIANTS[type] || VARIANTS.info
  const Icon = config.icon

  return (
    <div
      role="alert"
      className={`flex items-start justify-between gap-3 rounded-2xl border p-4 ${config.container} ${className}`}
    >
      <div className="flex items-start gap-3">
        <Icon className="mt-0.5 h-5 w-5 shrink-0" />
        <div>
          {title && <p className="text-sm font-semibold">{title}</p>}
          {message && <p className="mt-0.5 text-sm opacity-90">{message}</p>}
        </div>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="rounded-lg p-1 opacity-70 transition-opacity hover:opacity-100"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}
