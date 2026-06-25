import type { PropsWithChildren, ReactNode } from 'react'

import { cn } from '../../lib/cn'
import { Button } from './Button'

import { X } from 'lucide-react'

export function Modal({
  open,
  title,
  description,
  onClose,
  children,
  footer,
}: PropsWithChildren<{
  open: boolean
  title: string
  description?: string
  onClose: () => void
  footer?: ReactNode
}>) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        className="absolute inset-0 bg-black/60 backdrop-blur-md"
        aria-label="Close modal"
        onClick={onClose}
      />
      <div className={cn('relative w-full max-w-xl animate-fade-in glass rounded-3xl p-5')}>
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <div className="text-lg font-semibold text-zinc-50">{title}</div>
            {description ? <div className="mt-1 text-sm text-zinc-400">{description}</div> : null}
          </div>
          <button 
            className="rounded-full p-2 text-zinc-400 hover:bg-white/10 hover:text-zinc-100 transition-colors"
            onClick={onClose}
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div>{children}</div>
        {footer ? <div className="mt-5 flex items-center justify-end gap-2">{footer}</div> : null}
      </div>
    </div>
  )
}

