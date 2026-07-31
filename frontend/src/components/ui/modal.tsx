import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  children: React.ReactNode
  className?: string
  size?: 'sm' | 'md' | 'lg'
  dark?: boolean
}

const sizeClasses = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
}

export function Modal({ isOpen, onClose, title, children, className, size = 'md', dark }: ModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    if (isOpen) document.addEventListener('keydown', handleEsc)
    return () => document.removeEventListener('keydown', handleEsc)
  }, [isOpen, onClose])

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            ref={overlayRef}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={(e) => e.target === overlayRef.current && onClose()}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', duration: 0.3 }}
            className={cn(
              'relative w-full rounded-2xl shadow-2xl',
              dark ? 'bg-[#111C2E] border border-[rgba(70,130,180,.18)]' : 'bg-white',
              sizeClasses[size],
              className
            )}
          >
            {title && (
              <div className={cn('flex items-center justify-between px-6 py-4 border-b', dark ? 'border-[rgba(70,130,180,.18)]' : 'border-gray-200')}>
                <h2 className={cn('text-lg font-semibold', dark ? 'text-[#F5F7FA]' : 'text-gray-900')}>{title}</h2>
                <button onClick={onClose} className={cn('p-1 rounded-lg transition-colors', dark ? 'hover:bg-white/5 text-[#94A3B8]' : 'hover:bg-gray-100')}>
                  <X size={20} />
                </button>
              </div>
            )}
            <div className={cn('px-6 py-4', dark ? 'text-[#94A3B8]' : '')}>{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
