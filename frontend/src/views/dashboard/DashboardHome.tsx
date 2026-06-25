import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { AlertTriangle, Package, ShoppingCart, Warehouse } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { api } from '../../lib/api'
import { Card, CardHeader } from '../../ui/primitives/Card'
import { Skeleton } from '../../ui/primitives/Skeleton'
import { cn } from '../../lib/cn'

type Summary = {
  totals: {
    products: number
    warehouses: number
    openPOs: number
    lowStock: number
  }
  trend: Array<{ day: string; movements: number }>
}

function StatCard({
  title,
  value,
  icon,
  tone,
  to,
}: {
  title: string
  value: number
  icon: React.ReactNode
  tone: 'indigo' | 'sky' | 'amber' | 'rose'
  to: string
}) {
  const toneCls =
    tone === 'indigo'
      ? 'from-indigo-500/20 to-purple-500/10'
      : tone === 'sky'
        ? 'from-sky-500/18 to-indigo-500/8'
        : tone === 'amber'
          ? 'from-amber-500/16 to-orange-500/8'
          : 'from-rose-500/16 to-pink-500/8'

  return (
    <Link to={to} className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-5 transition hover:bg-white/10 hover:shadow-glow hover:-translate-y-0.5 hover:border-white/20 block">
      <div className={cn('absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br blur-2xl opacity-60 group-hover:opacity-100 transition-opacity', toneCls)} />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <div className="text-sm font-medium text-zinc-400 group-hover:text-zinc-300 transition-colors">{title}</div>
          <div className="mt-1 text-3xl font-bold tracking-tight text-zinc-50">{value}</div>
        </div>
        <div className="rounded-2xl bg-white/5 p-2 text-zinc-200 shadow-[0_0_0_1px_rgba(255,255,255,0.06)] transition-all group-hover:bg-white/10 group-hover:scale-110">
          {icon}
        </div>
      </div>
    </Link>
  )
}

export function DashboardHome() {
  const { t } = useTranslation();
  const [data, setData] = useState<Summary | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let on = true
    setLoading(true)
    api
      .get('/dashboard/summary')
      .then((r) => {
        if (!on) return
        setData(r.data)
      })
      .finally(() => {
        if (!on) return
        setLoading(false)
      })
    return () => {
      on = false
    }
  }, [])

  const trend = useMemo(() => data?.trend ?? [], [data])

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {loading ? (
          <>
            <Skeleton className="h-[108px]" />
            <Skeleton className="h-[108px]" />
            <Skeleton className="h-[108px]" />
            <Skeleton className="h-[108px]" />
          </>
        ) : (
          <>
            <StatCard
              title={t('dashboard.products')}
              value={data?.totals.products ?? 0}
              icon={<Package className="h-5 w-5" />}
              tone="indigo"
              to="/app/products"
            />
            <StatCard
              title={t('dashboard.warehouses')}
              value={data?.totals.warehouses ?? 0}
              icon={<Warehouse className="h-5 w-5" />}
              tone="sky"
              to="/app/warehouses"
            />
            <StatCard
              title={t('dashboard.openPOs')}
              value={data?.totals.openPOs ?? 0}
              icon={<ShoppingCart className="h-5 w-5" />}
              tone="amber"
              to="/app/procurement"
            />
            <StatCard
              title={t('dashboard.lowStock')}
              value={data?.totals.lowStock ?? 0}
              icon={<AlertTriangle className="h-5 w-5" />}
              tone="rose"
              to="/app/reports"
            />
          </>
        )}
      </div>

      <Card>
        <CardHeader
          title={t('dashboard.chartTitle')}
          subtitle={t('dashboard.chartSubtitle')}
        />
        <div className="h-64">
          {loading ? (
            <Skeleton className="h-full w-full" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="movementsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#818cf8" stopOpacity={0.8}/>
                    <stop offset="90%" stopColor="#818cf8" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" stroke="rgba(255,255,255,0.08)" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: 'rgba(161,161,170,1)', fontSize: 13, fontWeight: 500 }} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} tickLine={false} dy={10} />
                <YAxis tick={{ fill: 'rgba(161,161,170,1)', fontSize: 13, fontWeight: 500 }} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} tickLine={false} dx={-10} />
                <Tooltip
                  cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 2, strokeDasharray: '4 4' }}
                  contentStyle={{
                    background: 'rgba(24,24,27,0.9)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    color: 'rgba(244,244,245,1)',
                    backdropFilter: 'blur(20px)',
                    borderRadius: 16,
                    padding: '12px 16px',
                    boxShadow: '0 20px 25px -5px rgba(0,0,0,0.5)',
                  }}
                  itemStyle={{ fontWeight: 600, color: '#818cf8' }}
                />
                <Area
                  type="monotone"
                  dataKey="movements"
                  stroke="#818cf8"
                  fill="url(#movementsGrad)"
                  strokeWidth={4}
                  activeDot={{ r: 7, fill: '#6366f1', stroke: '#fff', strokeWidth: 3, className: 'drop-shadow-glow' }}
                  animationDuration={1500}
                  animationEasing="ease-out"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>
    </div>
  )
}

