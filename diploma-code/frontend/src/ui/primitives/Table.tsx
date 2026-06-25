import { cn } from '../../lib/cn'

export function Table({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn('overflow-hidden rounded-3xl border border-white/10 bg-white/5', className)}>
      <table className="w-full text-sm">{children}</table>
    </div>
  )
}

export function THead({ children }: { children: React.ReactNode }) {
  return (
    <thead className="bg-white/5 text-xs uppercase tracking-wider text-zinc-400">
      {children}
    </thead>
  )
}

export function TRow({
  children,
  onClick,
}: {
  children: React.ReactNode
  onClick?: () => void
}) {
  return (
    <tr
      onClick={onClick}
      className={cn(
        'border-b border-white/6 last:border-0',
        onClick ? 'cursor-pointer hover:bg-white/5 transition' : '',
      )}
    >
      {children}
    </tr>
  )
}

export function TH({
  children,
  className,
  ...props
}: React.ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th className={cn('px-4 py-3 text-left font-medium', className)} {...props}>
      {children}
    </th>
  )
}

export function TD({
  children,
  className,
  ...props
}: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td className={cn('px-4 py-3 text-zinc-200', className)} {...props}>
      {children}
    </td>
  )
}

