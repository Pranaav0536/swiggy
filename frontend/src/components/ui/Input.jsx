export function Input({
  label,
  id,
  error,
  helperText,
  icon: Icon,
  multiline = false,
  rows = 3,
  className = '',
  ...props
}) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined)
  const baseClass = `w-full rounded-xl border bg-white text-sm text-[#0F2F28] placeholder:text-gray-400 transition-colors focus:outline-none focus:ring-2 ${
    error
      ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
      : 'border-gray-200 focus:border-[#FC8019] focus:ring-[#FC8019]/20'
  } ${Icon && !multiline ? 'pl-10 pr-3.5' : 'px-3.5'} py-2.5`

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-[#0F2F28]">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && !multiline && (
          <Icon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gray-400" />
        )}
        {multiline ? (
          <textarea id={inputId} rows={rows} className={baseClass} {...props} />
        ) : (
          <input id={inputId} className={baseClass} {...props} />
        )}
      </div>
      {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
      {!error && helperText && <p className="mt-1 text-xs text-gray-500">{helperText}</p>}
    </div>
  )
}
