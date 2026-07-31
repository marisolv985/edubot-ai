import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  placeholder?: string
  options: { value: string | number; label: string }[]
  dark?: boolean
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, id, options, placeholder, dark, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={id} className={cn('block text-sm font-medium mb-1', dark ? 'text-[#F5F7FA]' : 'text-gray-700')}>
            {label}
          </label>
        )}
        <select
          id={id}
          ref={ref}
          className={cn(
            'flex h-10 w-full rounded-lg border px-3 py-2 text-sm',
            'focus:outline-none focus:ring-2 focus:border-transparent',
            'disabled:cursor-not-allowed disabled:opacity-50',
            dark
              ? 'border-[rgba(70,130,180,.18)] bg-[#0B1526] text-[#F5F7FA] focus:ring-[#2D9CFF]/30'
              : 'border-gray-300 bg-white text-gray-900 focus:ring-primary-500',
            error && 'border-red-500 focus:ring-red-500',
            className
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled className={dark ? 'bg-[#0B1526] text-[#64748B]' : ''}>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} className={dark ? 'bg-[#0B1526]' : ''}>
              {opt.label}
            </option>
          ))}
        </select>
        {error && <p className="mt-1 text-sm text-red-400">{error}</p>}
      </div>
    )
  }
)
Select.displayName = 'Select'

export { Select }
