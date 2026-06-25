import type { ButtonHTMLAttributes } from 'react'

import { cn } from '../../lib/cn'

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost'
type Size = 'sm' | 'md' | 'lg'

const base =
  'inline-flex items-center justify-center gap-2 rounded-2xl font-medium transition will-change-transform disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/40 focus-visible:ring-offset-0'

const variants: Record<Variant, string> = {
  primary:
    'bg-gradient-to-b from-indigo-400/90 to-indigo-600/90 text-white shadow-glow hover:shadow-glow hover:from-indigo-400 hover:to-indigo-600 active:scale-[0.98]',
  secondary:
    'glass-soft text-zinc-100 hover:bg-white/8 active:scale-[0.985] shadow-[0_0_0_1px_rgba(255,255,255,0.06)]',
  danger:
    'bg-gradient-to-b from-rose-500/90 to-rose-600/90 text-white shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_20px_60px_rgba(244,63,94,0.12)] hover:from-rose-500 hover:to-rose-600 active:scale-[0.98]',
  ghost: 'text-zinc-200 hover:bg-white/6 active:scale-[0.985]',
}

const sizes: Record<Size, string> = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-10 px-4 text-sm',
  lg: 'h-11 px-5 text-base',
}

export function Button({
  className,
  variant = 'primary',
  size = 'md',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  return (
    <button className={cn(base, variants[variant], sizes[size], className)} {...props} />
  )
}

