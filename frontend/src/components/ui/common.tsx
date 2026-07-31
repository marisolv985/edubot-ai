import { cn } from '@/lib/utils'

type CardProps = { children: React.ReactNode; className?: string; padding?: boolean; dark?: boolean; onClick?: () => void; hover?: boolean }

export function Card({ children, className, padding = true, dark, onClick, hover = false }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'rounded-2xl shadow-sm',
        dark
          ? 'border border-[rgba(70,130,180,.18)] bg-[#111C2E] text-[#F5F7FA]'
          : 'border border-gray-200 bg-white',
        padding && 'p-6',
        hover && 'cursor-pointer transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5',
        className
      )}
    >
      {children}
    </div>
  )
}

export function Spinner({ className, size = 24 }: { className?: string; size?: number }) {
  return (
    <svg className={cn('animate-spin', className)} style={{ width: size, height: size }} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity=".25" />
      <path fill="currentColor" opacity=".75" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  )
}

export function PageLoader() {
  return <div className="flex items-center justify-center min-h-[60vh]"><Spinner size={40} /></div>
}

export function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', className)}>{children}</span>
}

export function CardHeader({ children, className, dark }: { children: React.ReactNode; className?: string; dark?: boolean }) {
  return <div className={cn('mb-4 flex items-center justify-between', dark ? 'text-[#F5F7FA]' : '', className)}>{children}</div>
}

export function CardTitle({ children, className, dark }: { children: React.ReactNode; className?: string; dark?: boolean }) {
  return <h3 className={cn('text-lg font-semibold', dark ? 'text-[#F5F7FA]' : 'text-gray-900', className)}>{children}</h3>
}

export function CardContent({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('', className)}>{children}</div>
}
