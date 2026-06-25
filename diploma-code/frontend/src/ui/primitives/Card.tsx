import type { PropsWithChildren, ReactNode } from 'react'

import { cn } from '../../lib/cn'

export function Card({
  className,
  children,
}: PropsWithChildren<{
  className?: string
}>) {
  return <div className={cn('glass rounded-3xl p-5 md:p-6', className)}>{children}</div>
}

export function CardHeader({
  title,
  subtitle,
  right,
}: {
  title: string
  subtitle?: string
  right?: ReactNode
}) {
  return (
    <div className="mb-4 flex items-start justify-between gap-4">
      <div>
        <div className="text-base font-semibold text-zinc-50">{title}</div>
        {subtitle ? <div className="mt-1 text-sm text-zinc-400">{subtitle}</div> : null}
      </div>
      {right ? <div className="pt-0.5">{right}</div> : null}
    </div>
  )
}

