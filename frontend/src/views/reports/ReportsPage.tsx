import { useEffect, useMemo, useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { AlertTriangle, ArrowDownLeft, ArrowRightLeft, ArrowUpRight, BarChart3, ShoppingCart } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { api } from '../../lib/api'
import { cn } from '../../lib/cn'
import { Badge } from '../../ui/primitives/Badge'
import { Card, CardHeader } from '../../ui/primitives/Card'
import { Skeleton } from '../../ui/primitives/Skeleton'
import { Table, TD, TH, THead, TRow } from '../../ui/primitives/Table'

type Report = {
  summary: {
    movementsLast30Days: number
    lowStock: number
    openPOs: number
    inCount: number
    outCount: number
    transferCount: number
  }
  trend: Array<{ day: string; movements: number }>
  movementByType: Array<{ type: string; count: number }>
  topProducts: Array<{ name: string; movements: number }>
  lowStock: Array<{ name: string; sku: string; qty: number; minQty: number }>
}

function StatCard({
  title,
  value,
  icon,
  tone,
}: {
  title: string
  value: number
  icon: React.ReactNode
  tone: 'indigo' | 'sky' | 'amber' | 'rose'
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
    <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-5">
      <div className={cn('absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br blur-2xl opacity-60', toneCls)} />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <div className="text-sm font-medium text-zinc-400">{title}</div>
          <div className="mt-1 text-3xl font-bold tracking-tight text-zinc-50">{value}</div>
        </div>
        <div className="rounded-2xl bg-white/5 p-2 text-zinc-200 shadow-[0_0_0_1px_rgba(255,255,255,0.06)]">
          {icon}
        </div>
      </div>
    </div>
  )
}

const tooltipStyle = {
  background: 'rgba(24,24,27,0.9)',
  border: '1px solid rgba(255,255,255,0.15)',
  color: 'rgba(244,244,245,1)',
  backdropFilter: 'blur(20px)',
  borderRadius: 16,
  padding: '12px 16px',
  boxShadow: '0 20px 25px -5px rgba(0,0,0,0.5)',
}

export function ReportsPage() {
  const { t } = useTranslation()
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<Report | null>(null)

  useEffect(() => {
    let on = true
    setLoading(true)
    api
      .get('/reports/overview')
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
  const movementByType = useMemo(
    () =>
      (data?.movementByType ?? []).map((item) => ({
        ...item,
        label: t(`reports.type_${item.type}`),
      })),
    [data, t],
  )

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
              title={t('reports.movements30d')}
              value={data?.summary.movementsLast30Days ?? 0}
              icon={<BarChart3 className="h-5 w-5" />}
              tone="indigo"
            />
            <StatCard
              title={t('reports.lowStock')}
              value={data?.summary.lowStock ?? 0}
              icon={<AlertTriangle className="h-5 w-5" />}
              tone="rose"
            />
            <StatCard
              title={t('reports.openPOs')}
              value={data?.summary.openPOs ?? 0}
              icon={<ShoppingCart className="h-5 w-5" />}
              tone="amber"
            />
            <StatCard
              title={t('reports.netFlow')}
              value={(data?.summary.inCount ?? 0) - (data?.summary.outCount ?? 0)}
              icon={<ArrowRightLeft className="h-5 w-5" />}
              tone="sky"
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title={t('reports.chartTitle')} subtitle={t('reports.chartSubtitle')} />
          <div className="h-64">
            {loading ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="reportsMovementsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#818cf8" stopOpacity={0.8} />
                      <stop offset="90%" stopColor="#818cf8" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="4 4" stroke="rgba(255,255,255,0.08)" vertical={false} />
                  <XAxis
                    dataKey="day"
                    tick={{ fill: 'rgba(161,161,170,1)', fontSize: 12, fontWeight: 500 }}
                    axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                    tickLine={false}
                    dy={10}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    tick={{ fill: 'rgba(161,161,170,1)', fontSize: 12, fontWeight: 500 }}
                    axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                    tickLine={false}
                    dx={-10}
                    allowDecimals={false}
                  />
                  <Tooltip
                    cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 2, strokeDasharray: '4 4' }}
                    contentStyle={tooltipStyle}
                    itemStyle={{ fontWeight: 600, color: '#818cf8' }}
                    labelFormatter={(label) => t('reports.chartTooltipDay', { day: label })}
                  />
                  <Area
                    type="monotone"
                    dataKey="movements"
                    name={t('reports.movements')}
                    stroke="#818cf8"
                    fill="url(#reportsMovementsGrad)"
                    strokeWidth={3}
                    activeDot={{ r: 6, fill: '#6366f1', stroke: '#fff', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title={t('reports.byTypeTitle')} subtitle={t('reports.byTypeSubtitle')} />
          <div className="h-64">
            {loading ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={movementByType} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="4 4" stroke="rgba(255,255,255,0.08)" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: 'rgba(161,161,170,1)', fontSize: 12, fontWeight: 500 }}
                    axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: 'rgba(161,161,170,1)', fontSize: 12, fontWeight: 500 }}
                    axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                    tickLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip contentStyle={tooltipStyle} itemStyle={{ fontWeight: 600, color: '#38bdf8' }} />
                  <Bar dataKey="count" fill="#38bdf8" radius={[8, 8, 0, 0]} maxBarSize={48} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
          {!loading && data ? (
            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs text-zinc-400">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                <ArrowDownLeft className="mx-auto mb-1 h-4 w-4 text-emerald-400" />
                <div className="font-semibold text-zinc-100">{data.summary.inCount}</div>
                <div>{t('reports.type_IN')}</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                <ArrowUpRight className="mx-auto mb-1 h-4 w-4 text-rose-400" />
                <div className="font-semibold text-zinc-100">{data.summary.outCount}</div>
                <div>{t('reports.type_OUT')}</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                <ArrowRightLeft className="mx-auto mb-1 h-4 w-4 text-sky-400" />
                <div className="font-semibold text-zinc-100">{data.summary.transferCount}</div>
                <div>{t('reports.type_TRANSFER')}</div>
              </div>
            </div>
          ) : null}
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader title={t('reports.lowStockTitle')} subtitle={t('reports.lowStockSubtitle')} />
          <div className="p-1">
            {loading ? (
              <div className="space-y-2 p-4">
                <Skeleton className="h-10" />
                <Skeleton className="h-10" />
                <Skeleton className="h-10" />
              </div>
            ) : (
              <Table>
                <THead>
                  <TRow>
                    <TH>{t('reports.colProduct')}</TH>
                    <TH>{t('reports.colSku')}</TH>
                    <TH className="text-right">{t('reports.colQty')}</TH>
                    <TH className="text-right">{t('reports.colMinQty')}</TH>
                  </TRow>
                </THead>
                <tbody>
                  {data?.lowStock.map((p) => (
                    <TRow key={p.sku}>
                      <TD className="font-medium text-zinc-100">{p.name}</TD>
                      <TD className="text-zinc-400">{p.sku}</TD>
                      <TD className="text-right">
                        <Badge variant={p.qty === 0 ? 'danger' : 'warning'}>{String(p.qty)}</Badge>
                      </TD>
                      <TD className="text-right text-zinc-400">{p.minQty}</TD>
                    </TRow>
                  ))}
                  {!data?.lowStock.length && (
                    <TRow>
                      <TD colSpan={4} className="py-8 text-center text-zinc-400">
                        {t('reports.noLowStock')}
                      </TD>
                    </TRow>
                  )}
                </tbody>
              </Table>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title={t('reports.topProductsTitle')} subtitle={t('reports.topProductsSubtitle')} />
          <div className="p-1">
            {loading ? (
              <div className="space-y-2 p-4">
                <Skeleton className="h-10" />
                <Skeleton className="h-10" />
                <Skeleton className="h-10" />
              </div>
            ) : (
              <Table>
                <THead>
                  <TRow>
                    <TH>#</TH>
                    <TH>{t('reports.colProduct')}</TH>
                    <TH className="text-right">{t('reports.colMovements')}</TH>
                  </TRow>
                </THead>
                <tbody>
                  {data?.topProducts.map((p, idx) => (
                    <TRow key={p.name}>
                      <TD className="w-10 text-zinc-500">{idx + 1}</TD>
                      <TD className="font-medium text-zinc-100">{p.name}</TD>
                      <TD className="text-right font-bold text-indigo-400">{p.movements}</TD>
                    </TRow>
                  ))}
                  {!data?.topProducts.length && (
                    <TRow>
                      <TD colSpan={3} className="py-8 text-center text-zinc-400">
                        {t('reports.noData')}
                      </TD>
                    </TRow>
                  )}
                </tbody>
              </Table>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
