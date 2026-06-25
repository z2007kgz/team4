import { cn } from '../../lib/cn'

export function Badge({
  variant = 'neutral',
  children,
}: {
  variant?: 'neutral' | 'success' | 'warning' | 'danger' | 'info'
  children: string
}) {
  const v =
    variant === 'success'
      ? 'bg-emerald-400/10 text-emerald-200 border-emerald-400/20'
      : variant === 'warning'
        ? 'bg-amber-400/10 text-amber-200 border-amber-400/20'
        : variant === 'danger'
          ? 'bg-rose-400/10 text-rose-200 border-rose-400/20'
          : variant === 'info'
            ? 'bg-sky-400/10 text-sky-200 border-sky-400/20'
            : 'bg-white/6 text-zinc-200 border-white/10'

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium tracking-wide',
        v,
      )}
    >
      {children}
    </span>
  )
}

