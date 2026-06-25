import { useEffect, useState } from 'react'
import { ArrowDownCircle, ArrowLeftRight, ArrowUpCircle, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'

import { api } from '../../lib/api'
import { Badge } from '../../ui/primitives/Badge'
import { Button } from '../../ui/primitives/Button'
import { Card, CardHeader } from '../../ui/primitives/Card'
import { Input } from '../../ui/primitives/Input'
import { Modal } from '../../ui/primitives/Modal'
import { Skeleton } from '../../ui/primitives/Skeleton'
import { Table, TD, TH, THead, TRow } from '../../ui/primitives/Table'

type Movement = {
  id: string
  type: 'IN' | 'OUT' | 'TRANSFER'
  qty: number
  createdAt: string
  product: { id: string; name: string; sku: string }
  fromWarehouse?: { id: string; code: string } | null
  toWarehouse?: { id: string; code: string } | null
}

type Product = { id: string; name: string; sku: string }
type Warehouse = { id: string; name: string; code: string }

export function StockMovementsPage() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState<Movement[]>([])
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [products, setProducts] = useState<Product[]>([])
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])

  const [form, setForm] = useState({
    type: 'IN' as 'IN' | 'OUT' | 'TRANSFER',
    productId: '',
    warehouseId: '',
    fromWarehouseId: '',
    toWarehouseId: '',
    qty: 1,
    note: '',
  })

  async function load() {
    setLoading(true)
    try {
      const [movRes, prodRes, whRes] = await Promise.all([
        api.get('/stock/movements'),
        api.get('/products'),
        api.get('/warehouses'),
      ])
      setItems(movRes.data.items)
      setProducts(prodRes.data.items)
      setWarehouses(whRes.data.items)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  async function submit() {
    if (!form.productId) return toast.error(t('stock.selectProduct'))
    setBusy(true)
    try {
      if (form.type === 'IN') {
        if (!form.warehouseId) return toast.error(t('stock.selectWarehouse'))
        await api.post('/stock/in', {
          productId: form.productId,
          warehouseId: form.warehouseId,
          qty: form.qty,
          note: form.note || undefined,
        })
      } else if (form.type === 'OUT') {
        if (!form.warehouseId) return toast.error(t('stock.selectWarehouse'))
        await api.post('/stock/out', {
          productId: form.productId,
          warehouseId: form.warehouseId,
          qty: form.qty,
          note: form.note || undefined,
        })
      } else {
        if (!form.fromWarehouseId || !form.toWarehouseId) return toast.error(t('stock.selectWarehouses'))
        await api.post('/stock/transfer', {
          productId: form.productId,
          fromWarehouseId: form.fromWarehouseId,
          toWarehouseId: form.toWarehouseId,
          qty: form.qty,
          note: form.note || undefined,
        })
      }
      toast.success(t('stock.movementCreated'))
      setOpen(false)
      setForm({ type: 'IN', productId: '', warehouseId: '', fromWarehouseId: '', toWarehouseId: '', qty: 1, note: '' })
      await load()
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? err?.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card>
      <CardHeader
        title={t('stock.title')}
        subtitle={t('stock.subtitle')}
        right={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            {t('stock.newMovement')}
          </Button>
        }
      />

      {loading ? (
        <div className="space-y-2">
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      ) : (
        <Table>
          <THead>
            <TRow>
              <TH>{t('common.type')}</TH>
              <TH>{t('stock.colProduct')}</TH>
              <TH>{t('stock.colQty')}</TH>
              <TH>{t('stock.colFrom')}</TH>
              <TH>{t('stock.colTo')}</TH>
              <TH className="text-right">{t('common.date')}</TH>
            </TRow>
          </THead>
          <tbody>
            {items.map((m) => (
              <TRow key={m.id}>
                <TD>
                  <div className="flex items-center gap-2">
                    {m.type === 'IN' ? (
                      <ArrowDownCircle className="h-4 w-4 text-emerald-300" />
                    ) : m.type === 'OUT' ? (
                      <ArrowUpCircle className="h-4 w-4 text-rose-300" />
                    ) : (
                      <ArrowLeftRight className="h-4 w-4 text-sky-300" />
                    )}
                    <Badge
                      variant={
                        m.type === 'IN' ? 'success' : m.type === 'OUT' ? 'danger' : 'info'
                      }
                    >
                      {m.type}
                    </Badge>
                  </div>
                </TD>
                <TD>
                  <div className="font-medium text-zinc-50">{m.product.name}</div>
                  <div className="text-xs text-zinc-500">{m.product.sku}</div>
                </TD>
                <TD className="text-zinc-300">{m.qty}</TD>
                <TD className="text-zinc-300">{m.fromWarehouse?.code ?? '—'}</TD>
                <TD className="text-zinc-300">{m.toWarehouse?.code ?? '—'}</TD>
                <TD className="text-right text-zinc-400">
                  {new Date(m.createdAt).toLocaleString()}
                </TD>
              </TRow>
            ))}
            {items.length === 0 ? (
              <TRow>
                <TD colSpan={6} className="py-8 text-center text-zinc-400">
                  {t('stock.noMovements')}
                </TD>
              </TRow>
            ) : null}
          </tbody>
        </Table>
      )}

      <Modal
        open={open}
        title={t('stock.newMovement')}
        description={t('stock.modalDesc')}
        onClose={() => setOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)} disabled={busy}>
              {t('common.cancel')}
            </Button>
            <Button onClick={() => void submit()} disabled={busy || !form.productId || form.qty < 1}>
              {busy ? t('common.saving') : t('common.save')}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          {/* Type selector */}
          <div>
            <div className="mb-1 text-sm font-medium text-zinc-200">{t('common.type')}</div>
            <div className="glass-soft rounded-2xl p-2">
              <div className="grid grid-cols-3 gap-2">
                {(['IN', 'OUT', 'TRANSFER'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, type }))}
                    className={[
                      'flex items-center justify-center gap-2 rounded-2xl px-3 py-2 text-sm transition',
                      form.type === type
                        ? 'bg-gradient-to-r from-indigo-500/18 to-purple-500/14 text-zinc-50 shadow-[0_0_0_1px_rgba(255,255,255,0.10)]'
                        : 'text-zinc-300 hover:bg-white/6 hover:text-zinc-50',
                    ].join(' ')}
                  >
                    {type === 'IN' ? <ArrowDownCircle className="h-4 w-4 text-emerald-300" /> :
                      type === 'OUT' ? <ArrowUpCircle className="h-4 w-4 text-rose-300" /> :
                        <ArrowLeftRight className="h-4 w-4 text-sky-300" />}
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Product */}
          <div>
            <div className="mb-1 text-sm font-medium text-zinc-200">{t('stock.colProduct')}</div>
            <select
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-100 outline-none focus:ring-2 focus:ring-indigo-500/40"
              value={form.productId}
              onChange={(e) => setForm((f) => ({ ...f, productId: e.target.value }))}
            >
              <option value="" className="bg-zinc-900">{t('stock.selectProductPlaceholder')}</option>
              {products.map((p) => (
                <option key={p.id} value={p.id} className="bg-zinc-900">{p.name} ({p.sku})</option>
              ))}
            </select>
          </div>

          {/* Warehouse(s) */}
          {form.type !== 'TRANSFER' ? (
            <div>
              <div className="mb-1 text-sm font-medium text-zinc-200">{t('stock.colWarehouse')}</div>
              <select
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-100 outline-none focus:ring-2 focus:ring-indigo-500/40"
                value={form.warehouseId}
                onChange={(e) => setForm((f) => ({ ...f, warehouseId: e.target.value }))}
              >
                <option value="" className="bg-zinc-900">{t('stock.selectWarehousePlaceholder')}</option>
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id} className="bg-zinc-900">{w.name} ({w.code})</option>
                ))}
              </select>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="mb-1 text-sm font-medium text-zinc-200">{t('stock.colFrom')}</div>
                <select
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-100 outline-none focus:ring-2 focus:ring-indigo-500/40"
                  value={form.fromWarehouseId}
                  onChange={(e) => setForm((f) => ({ ...f, fromWarehouseId: e.target.value }))}
                >
                  <option value="" className="bg-zinc-900">—</option>
                  {warehouses.map((w) => (
                    <option key={w.id} value={w.id} className="bg-zinc-900">{w.code}</option>
                  ))}
                </select>
              </div>
              <div>
                <div className="mb-1 text-sm font-medium text-zinc-200">{t('stock.colTo')}</div>
                <select
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-100 outline-none focus:ring-2 focus:ring-indigo-500/40"
                  value={form.toWarehouseId}
                  onChange={(e) => setForm((f) => ({ ...f, toWarehouseId: e.target.value }))}
                >
                  <option value="" className="bg-zinc-900">—</option>
                  {warehouses.map((w) => (
                    <option key={w.id} value={w.id} className="bg-zinc-900">{w.code}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Qty */}
          <div>
            <div className="mb-1 text-sm font-medium text-zinc-200">{t('stock.colQty')}</div>
            <Input
              type="number"
              value={String(form.qty)}
              onChange={(e) => setForm((f) => ({ ...f, qty: Number(e.target.value || 1) }))}
            />
          </div>

          {/* Note */}
          <div>
            <div className="mb-1 text-sm font-medium text-zinc-200">{t('stock.note')}</div>
            <Input
              value={form.note}
              placeholder={t('stock.notePlaceholder')}
              onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
            />
          </div>
        </div>
      </Modal>
    </Card>
  )
}
