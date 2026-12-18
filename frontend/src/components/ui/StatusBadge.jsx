import {
  AlertCircle,
  CheckCircle2,
  Clock,
  HelpCircle,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react'

const STATUS_STYLES = {
  verified: {
    label: 'Verified',
    classes: 'bg-[#DDF4E8] text-[#1E9E63] border-[#1E9E63]/20',
    icon: ShieldCheck,
  },
  not_verified: {
    label: 'Not Verified',
    classes: 'bg-[#FFE9D6] text-[#FC8019] border-[#FC8019]/25',
    icon: ShieldAlert,
  },
  unable_to_verify: {
    label: 'Unable to Verify',
    classes: 'bg-[#DCEEFF] text-[#0F2F28] border-[#0F2F28]/15',
    icon: HelpCircle,
  },
  unavailable: {
    label: 'Unavailable',
    classes: 'bg-gray-100 text-gray-600 border-gray-200',
    icon: AlertCircle,
  },
  expired: {
    label: 'Expired',
    classes: 'bg-red-50 text-red-700 border-red-200',
    icon: XCircle,
  },
  pending: {
    label: 'Pending Review',
    classes: 'bg-[#FFE9D6] text-[#FC8019] border-[#FC8019]/25',
    icon: Clock,
  },
  in_review: {
    label: 'In Review',
    classes: 'bg-[#DCEEFF] text-[#0F2F28] border-[#0F2F28]/15',
    icon: Clock,
  },
  resolved: {
    label: 'Resolved',
    classes: 'bg-[#DDF4E8] text-[#1E9E63] border-[#1E9E63]/20',
    icon: CheckCircle2,
  },
  approved: {
    label: 'Approved',
    classes: 'bg-[#DDF4E8] text-[#1E9E63] border-[#1E9E63]/20',
    icon: CheckCircle2,
  },
  rejected: {
    label: 'Rejected',
    classes: 'bg-red-50 text-red-700 border-red-200',
    icon: XCircle,
  },
  high: {
    label: 'High Priority',
    classes: 'bg-red-50 text-red-700 border-red-200',
    icon: AlertCircle,
  },
  medium: {
    label: 'Medium Priority',
    classes: 'bg-[#FFE9D6] text-[#FC8019] border-[#FC8019]/25',
    icon: Clock,
  },
  low: {
    label: 'Low Priority',
    classes: 'bg-[#DCEEFF] text-[#0F2F28] border-[#0F2F28]/15',
    icon: CheckCircle2,
  },
}

export function StatusBadge({ status, label, showIcon = true, className = '' }) {
  const key = String(status || 'unavailable').toLowerCase().replace(/\s+/g, '_')
  const config = STATUS_STYLES[key] || STATUS_STYLES.unavailable
  const Icon = config.icon

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${config.classes} ${className}`}
    >
      {showIcon && Icon && <Icon className="h-3.5 w-3.5 shrink-0" />}
      {label || config.label}
    </span>
  )
}
