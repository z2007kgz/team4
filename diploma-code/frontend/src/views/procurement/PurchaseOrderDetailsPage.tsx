import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle, Plus, Trash2, XCircle } from 'lucide-react'
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'

import { api } from '../../lib/api'
import { useAuthStore } from '../../state/authStore'
import { Badge } from '../../ui/primitives/Badge'
import { Button } from '../../ui/primitives/Button'
import { Card, CardHeader } from '../../ui/primitives/Card'
import { Input } from '../../ui/primitives/Input'
import { Modal } from '../../ui/primitives/Modal'
import { Skeleton } from '../../ui/primitives/Skeleton'
import { Table, TD, TH, THead, TRow } from '../../ui/primitives/Table'

type Product = { id: string; name: string; sku: string; unit: string }
type PurchaseItem = { id: string; productId: string; qty: number; price: string; product: Product }
type PO = {
  id: string
  code: string
  status: 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'RECEIVED' | 'CANCELLED'
  createdAt: string
  supplier: { id: string; name: string; email: string | null; phone: string | null }
  createdBy: { id: string; username: string }
  items: PurchaseItem[]
}

function statusVariant(status: PO['status']) {
  if (status === 'RECEIVED') return 'success'
  if (status === 'CANCELLED') return 'danger'
  if (status === 'APPROVED') return 'info'
  if (status === 'SUBMITTED') return 'warning'
  return 'neutral'
}

const roleTransitions: Record<string, Record<string, { to: string; labelKey: string; variant: 'primary' | 'secondary' | 'danger' }[]>> = {
  Staff: {
    DRAFT: [{ to: 'SUBMITTED', labelKey: 'procurement.actionSubmit', variant: 'primary' }],
  },
  Manager: {
    SUBMITTED: [
      { to: 'APPROVED', labelKey: 'procurement.actionApprove', variant: 'primary' },
      { to: 'CANCELLED', labelKey: 'procurement.actionCancel', variant: 'danger' },
    ],
    APPROVED: [
      { to: 'RECEIVED', labelKey: 'procurement.actionReceive', variant: 'primary' },
      { to: 'CANCELLED', labelKey: 'procurement.actionCancel', variant: 'danger' },
    ],
  },
  Admin: {
    DRAFT: [
      { to: 'SUBMITTED', labelKey: 'procurement.actionSubmit', variant: 'primary' },
      { to: 'CANCELLED', labelKey: 'procurement.actionCancel', variant: 'danger' },
    ],
    SUBMITTED: [
      { to: 'APPROVED', labelKey: 'procurement.actionApprove', variant: 'primary' },
      { to: 'CANCELLED', labelKey: 'procurement.actionCancel', variant: 'danger' },
    ],
    APPROVED: [
      { to: 'RECEIVED', labelKey: 'procurement.actionReceive', variant: 'primary' },
      { to: 'CANCELLED', labelKey: 'procurement.actionCancel', variant: 'danger' },
    ],
  },
}

export function PurchaseOrderDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const role = user?.role ?? ''

  const [loading, setLoading] = useState(true)
  const [po, setPo] = useState<PO | null>(null)
  
  // Products list for the modal
  const [products, setProducts] = useState<Product[]>([])
  
  // Modal state
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [actionBusy, setActionBusy] = useState<string | null>(null)
  
  // Add item form state
  const [form, setForm] = useState({ productId: '', qty: 1, price: 0 })

  async function load() {
    setLoading(true)
    try {
      const [poRes, prodRes] = await Promise.all([
        api.get(`/procurement/purchase-orders/${id}`),
        api.get('/products', { params: { active: 'true' } }).catch(() => ({ data: { items: [] } }))
      ])
      setPo(poRes.data.item)
      setProducts(prodRes.data.items || [])
    } catch (err: any) {
      toast.error('Failed to load order', { description: err?.response?.data?.message ?? err?.message })
      navigate('/app/procurement')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  async function addItem() {
    if (!form.productId || form.qty < 1 || form.price < 0) return
    setBusy(true)
    try {
      await api.post(`/procurement/purchase-orders/${id}/items`, form)
      toast.success('Item added')
      setOpen(false)
      setForm({ productId: '', qty: 1, price: 0 })
      await load()
    } catch (err: any) {
      toast.error('Could not add item', { description: err?.response?.data?.message ?? err?.message })
    } finally {
      setBusy(false)
    }
  }

  async function removeItem(itemId: string) {
    setBusy(true)
    try {
      await api.delete(`/procurement/purchase-orders/${id}/items/${itemId}`)
      toast.success('Item removed')
      await load()
    } catch (err: any) {
      toast.error('Could not remove item', { description: err?.response?.data?.message ?? err?.message })
    } finally {
      setBusy(false)
    }
  }

  async function changeStatus(toStatus: string) {
    if (!po) return
    setActionBusy(toStatus)
    try {
      await api.patch(`/procurement/purchase-orders/${po.id}/status`, { status: toStatus })
      toast.success(t('procurement.statusChanged'))
      await load()
    } catch (err: any) {
      toast.error('Failed to change status', { description: err?.response?.data?.message ?? err?.message })
    } finally {
      setActionBusy(null)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24" />
        <Skeleton className="h-64" />
      </div>
    )
  }

  if (!po) return null

  const transitions = roleTransitions[role]?.[po.status] ?? []
  const isDraft = po.status === 'DRAFT'
  const totalValue = po.items.reduce((acc, it) => acc + (it.qty * parseFloat(it.price)), 0)

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <Button variant="secondary" onClick={() => navigate('/app/procurement')}>
          <ArrowLeft className="h-4 w-4" />
          {t('poDetails.back')}
        </Button>
        <h1 className="text-2xl font-bold text-zinc-50">{po.code}</h1>
        <Badge variant={statusVariant(po.status)} className="ml-auto text-sm px-3 py-1">
          {t(`procurement.status_${po.status}`)}
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card className="md:col-span-2">
          <CardHeader
            title={t('poDetails.orderItems')}
            subtitle={t('poDetails.orderItemsDesc')}
            right={
              isDraft && (
                <Button onClick={() => setOpen(true)} disabled={busy}>
                  <Plus className="h-4 w-4" />
                  {t('poDetails.addItem')}
                </Button>
              )
            }
          />
          <Table>
            <THead>
              <TRow>
                <TH>{t('poDetails.colProduct')}</TH>
                <TH>{t('poDetails.colSku')}</TH>
                <TH className="text-right">{t('poDetails.colQty')}</TH>
                <TH className="text-right">{t('poDetails.colPrice')}</TH>
                <TH className="text-right">{t('poDetails.colTotal')}</TH>
                {isDraft && <TH className="w-10"></TH>}
              </TRow>
            </THead>
            <tbody>
              {po.items.map((item) => {
                const total = item.qty * parseFloat(item.price)
                return (
                  <TRow key={item.id}>
                    <TD className="font-medium text-zinc-50">{item.product.name}</TD>
                    <TD className="text-zinc-400">{item.product.sku}</TD>
                    <TD className="text-right font-medium text-zinc-200">
                      {item.qty} <span className="text-zinc-500 text-xs ml-1">{item.product.unit}</span>
                    </TD>
                    <TD className="text-right text-zinc-300">${parseFloat(item.price).toFixed(2)}</TD>
                    <TD className="text-right font-bold text-indigo-400">${total.toFixed(2)}</TD>
                    {isDraft && (
                      <TD>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => void removeItem(item.id)}
                          className="text-rose-400 hover:text-rose-300 hover:bg-rose-400/10"
                          disabled={busy}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TD>
                    )}
                  </TRow>
                )
              })}
              {po.items.length === 0 && (
                <TRow>
                  <TD colSpan={isDraft ? 6 : 5} className="py-8 text-center text-zinc-400">
                    {t('poDetails.noItems')}
                  </TD>
                </TRow>
              )}
              {po.items.length > 0 && (
                <TRow className="bg-white/5">
                  <TD colSpan={4} className="text-right font-medium text-zinc-300">{t('poDetails.totalValue')}</TD>
                  <TD className="text-right font-bold text-emerald-400 text-lg">${totalValue.toFixed(2)}</TD>
                  {isDraft && <TD></TD>}
                </TRow>
              )}
            </tbody>
          </Table>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardHeader title={t('poDetails.orderInfo')} subtitle={t('poDetails.orderInfoDesc')} />
            <div className="p-5 space-y-4 text-sm text-zinc-300">
              <div>
                <div className="text-zinc-500 font-medium mb-1">{t('poDetails.supplier')}</div>
                <div className="font-semibold text-zinc-100">{po.supplier.name}</div>
                {po.supplier.email && <div>{po.supplier.email}</div>}
                {po.supplier.phone && <div>{po.supplier.phone}</div>}
              </div>
              <div>
                <div className="text-zinc-500 font-medium mb-1">{t('poDetails.createdBy')}</div>
                <div>{po.createdBy.username}</div>
              </div>
              <div>
                <div className="text-zinc-500 font-medium mb-1">{t('poDetails.dateCreated')}</div>
                <div>{new Date(po.createdAt).toLocaleDateString()} {new Date(po.createdAt).toLocaleTimeString()}</div>
              </div>
            </div>
          </Card>

          {transitions.length > 0 && (
            <Card>
              <CardHeader title={t('poDetails.actions')} subtitle={t('poDetails.actionsDesc')} />
              <div className="p-5 flex flex-col gap-3">
                {transitions.map((action) => (
                  <Button
                    key={action.to}
                    variant={action.variant === 'danger' ? 'danger' : action.variant === 'primary' ? 'primary' : 'secondary'}
                    disabled={actionBusy !== null || busy || (action.to === 'SUBMITTED' && po.items.length === 0)}
                    onClick={() => void changeStatus(action.to)}
                    className="w-full justify-center"
                  >
                    {action.to === 'RECEIVED' && <CheckCircle className="h-4 w-4 mr-2" />}
                    {action.to === 'CANCELLED' && <XCircle className="h-4 w-4 mr-2" />}
                    {t(action.labelKey)}
                  </Button>
                ))}
                {isDraft && po.items.length === 0 && (
                  <div className="text-xs text-center text-amber-500/80 mt-1">
                    {t('poDetails.addItemsBeforeSubmit')}
                  </div>
                )}
              </div>
            </Card>
          )}
        </div>
      </div>

      <Modal
        open={open}
        title={t('poDetails.addItemTitle')}
        description={t('poDetails.addItemDesc')}
        onClose={() => setOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)} disabled={busy}>
              {t('common.cancel')}
            </Button>
            <Button onClick={() => void addItem()} disabled={busy || !form.productId || form.qty < 1 || form.price < 0}>
              {t('poDetails.addItem')}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <div className="mb-1 text-sm font-medium text-zinc-200">{t('poDetails.colProduct')}</div>
            <div className="group relative flex flex-1 items-center rounded-2xl border border-white/10 bg-white/5 px-3 py-2.5 backdrop-blur-glass transition focus-within:glow-ring shadow-[0_0_0_1px_rgba(255,255,255,0.04)]">
              <select
                className="w-full appearance-none bg-transparent text-sm text-zinc-100 outline-none"
                value={form.productId}
                onChange={(e) => setForm({ ...form, productId: e.target.value })}
              >
                <option value="" disabled className="bg-zinc-800 text-zinc-400">{t('poDetails.selectProduct')}</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id} className="bg-zinc-800 text-zinc-100">
                    {p.name} ({p.sku})
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="mb-1 text-sm font-medium text-zinc-200">{t('poDetails.quantity')}</div>
              <Input
                type="number"
                min="1"
                value={String(form.qty)}
                onChange={(e) => setForm({ ...form, qty: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div>
              <div className="mb-1 text-sm font-medium text-zinc-200">{t('poDetails.unitPrice')}</div>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={String(form.price)}
                onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) || 0 })}
              />
            </div>
          </div>
          {form.qty > 0 && form.price >= 0 && (
            <div className="text-right text-sm text-zinc-400 mt-2">
              {t('poDetails.subtotal')} <strong className="text-indigo-400 ml-1">${(form.qty * form.price).toFixed(2)}</strong>
            </div>
          )}
        </div>
      </Modal>
    </div>
  )
}
