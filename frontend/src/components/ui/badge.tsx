import { cn } from '@/lib/utils'
import { cva, type VariantProps } from 'class-variance-authority'

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold',
  {
    variants: {
      variant: {
        default: 'bg-[rgba(148,163,184,.15)] text-[#94A3B8]',
        primary: 'bg-[rgba(45,156,255,.15)] text-[#7BC7FF]',
        success: 'bg-[rgba(34,197,94,.15)] text-[#4ADE80]',
        warning: 'bg-[rgba(250,204,21,.15)] text-[#FACC15]',
        danger: 'bg-[rgba(239,68,68,.15)] text-[#F87171]',
        info: 'bg-[rgba(14,165,233,.15)] text-[#38BDF8]',
        purple: 'bg-[rgba(139,92,246,.15)] text-[#A78BFA]',
      },
    },
    defaultVariants: { variant: 'default' },
  }
)

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}
