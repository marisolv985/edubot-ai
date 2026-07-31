import { FileSearch } from 'lucide-react'

interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: React.ReactNode
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="text-[#64748B] mb-4">
        {icon || <FileSearch size={64} />}
      </div>
      <h3 className="text-lg font-medium text-[#F5F7FA] mb-2">{title}</h3>
      {description && (
        <p className="text-sm text-[#94A3B8] text-center max-w-sm mb-4">{description}</p>
      )}
      {action}
    </div>
  )
}
