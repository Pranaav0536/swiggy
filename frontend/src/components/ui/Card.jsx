export function Card({ children, className = '', hover = false, padding = 'p-5', ...props }) {
  return (
    <div
      className={`rounded-2xl border border-gray-100 bg-white shadow-xs ${
        hover ? 'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md' : ''
      } ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({ children, className = '' }) {
  return <div className={`mb-4 flex items-start justify-between gap-3 ${className}`}>{children}</div>
}

export function CardTitle({ children, className = '' }) {
  return <h3 className={`text-base font-bold text-[#0F2F28] ${className}`}>{children}</h3>
}

export function CardDescription({ children, className = '' }) {
  return <p className={`mt-0.5 text-sm text-gray-500 ${className}`}>{children}</p>
}

export function CardContent({ children, className = '' }) {
  return <div className={className}>{children}</div>
}

export function CardFooter({ children, className = '' }) {
  return (
    <div className={`mt-4 flex items-center justify-between border-t border-gray-100 pt-4 ${className}`}>
      {children}
    </div>
  )
}
