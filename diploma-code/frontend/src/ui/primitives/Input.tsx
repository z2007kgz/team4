import type { InputHTMLAttributes, ReactNode } from 'react'

import { cn } from '../../lib/cn'

export function Input({
  className,
  icon,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { icon?: ReactNode }) {
  return (
    <div
      className={cn(
        'group relative flex items-center rounded-2xl border border-white/10 bg-white/5 backdrop-blur-glass px-3 py-2.5 shadow-[0_0_0_1px_rgba(255,255,255,0.04)] transition focus-within:glow-ring',
        className,
      )}
    >
      {icon ? <div className="mr-2 text-zinc-400">{icon}</div> : null}
      <input
        {...props}
        className={cn(
          'w-full bg-transparent text-sm text-zinc-100 placeholder:text-zinc-500 outline-none',
        )}
      />
    </div>
  )
}

