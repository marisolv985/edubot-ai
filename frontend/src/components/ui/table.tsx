import React from 'react'
import { cn } from '@/lib/utils'

interface TableProps { children: React.ReactNode; className?: string }

export function Table({ children, className }: TableProps) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-[rgba(70,130,180,.18)]">
      <table className={cn('w-full text-sm', className)}>{children}</table>
    </div>
  )
}

export function TableHead({ children, className }: TableProps) {
  return <thead className={cn('bg-[#0B1526] text-xs uppercase text-[#94A3B8]', className)}>{children}</thead>
}

export function TableHeader({ children, className }: TableProps) {
  return <th className={cn('whitespace-nowrap px-4 py-3 text-left font-medium', className)}>{children}</th>
}

export function TableBody({ children, className }: TableProps) {
  return <tbody className={cn('divide-y divide-[rgba(70,130,180,.1)]', className)}>{children}</tbody>
}

export function TableRow({ children, className }: TableProps & { onClick?: () => void }) {
  return <tr className={cn('bg-[#111C2E] transition-colors hover:bg-[#0B1526]', className)}>{children}</tr>
}

export function TableCell({ children, className }: TableProps) {
  return <td className={cn('whitespace-nowrap px-4 py-3 text-[#F5F7FA]', className)}>{children}</td>
}
