import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  dark?: boolean
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, id, dark, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={id} className={cn('block text-sm font-medium mb-1', dark ? 'text-[#F5F7FA]' : 'text-gray-700')}>
            {label}
          </label>
        )}
        <input
          id={id}
          ref={ref}
          className={cn(
            'flex h-10 w-full rounded-lg border px-3 py-2 text-sm',
            'placeholder:text-gray-400',
            'focus:outline-none focus:ring-2 focus:border-transparent',
            'disabled:cursor-not-allowed disabled:opacity-50',
            dark
              ? 'border-[rgba(70,130,180,.18)] bg-[#0B1526] text-[#F5F7FA] placeholder:text-[#64748B] focus:ring-[#2D9CFF]/30'
              : 'border-gray-300 bg-white text-gray-900 focus:ring-primary-500',
            error && 'border-red-500 focus:ring-red-500',
            className
          )}
          {...props}
        />
        {error && <p className="mt-1 text-sm text-red-400">{error}</p>}
      </div>
    )
  }
)
Input.displayName = 'Input'

export { Input }
