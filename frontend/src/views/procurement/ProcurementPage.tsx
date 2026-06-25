import { useEffect, useState } from 'react'
import { CheckCircle, Plus, XCircle } from 'lucide-react'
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

type PO = {
  id: string
  code: string
  status: 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'RECEIVED' | 'CANCELLED'
  createdAt: string
  supplier: { id: string; name: string }
  totalItems: number
}

function statusVariant(status: PO['status']) {
  if (status === 'RECEIVED') return 'success'
  if (status === 'CANCELLED') return 'danger'
  if (status === 'APPROVED') return 'info'
  if (status === 'SUBMITTED') return 'warning'
  return 'neutral'
}

// What transitions each role can trigger, and labels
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

import { useNavigate } from 'react-router-dom'

export function ProcurementPage() {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const role = user?.role ?? ''
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState<PO[]>([])
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [actionBusy, setActionBusy] = useState<string | null>(null)
  const [supplierName, setSupplierName] = useState('')

  async function load() {
    setLoading(true)
    try {
      const res = await api.get('/procurement/purchase-orders')
      setItems(res.data.items)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  async function create() {
    if (supplierName.trim().length < 2) return
    setBusy(true)
    try {
      const res = await api.post('/procurement/purchase-orders', { supplierName: supplierName.trim() })
      toast.success(t('procurement.created'))
      setOpen(false)
      setSupplierName('')
      navigate(`/app/procurement/${res.data.item.id}`)
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? err?.message)
      setBusy(false)
    }
  }

  async function changeStatus(po: PO, toStatus: string) {
    setActionBusy(po.id + toStatus)
    try {
      await api.patch(`/procurement/purchase-orders/${po.id}/status`, { status: toStatus })
      toast.success(t('procurement.statusChanged'))
      await load()
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? err?.message)
    } finally {
      setActionBusy(null)
    }
  }

  const transitions = roleTransitions[role] ?? {}

  return (
    <Card>
      <CardHeader
        title={t('procurement.title')}
        subtitle={t('procurement.subtitle')}
        right={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            {t('common.newPO')}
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
              <TH>{t('procurement.colPO')}</TH>
              <TH>{t('procurement.colSupplier')}</TH>
              <TH>{t('common.status')}</TH>
              <TH>{t('procurement.colItems')}</TH>
              <TH>{t('common.date')}</TH>
              <TH className="text-right">{t('common.actions')}</TH>
            </TRow>
          </THead>
          <tbody>
            {items.map((po) => {
              const available = transitions[po.status] ?? []
              return (
                <TRow 
                  key={po.id} 
                  className="cursor-pointer hover:bg-white/[0.02]"
                  onClick={(e) => {
                    const target = e.target as HTMLElement
                    if (target.closest('button')) return
                    navigate(`/app/procurement/${po.id}`)
                  }}
                >
                  <TD className="font-bold text-indigo-400">{po.code}</TD>
                  <TD className="text-zinc-300">{po.supplier.name}</TD>
                  <TD>
                    <Badge variant={statusVariant(po.status)}>{t(`procurement.status_${po.status}`)}</Badge>
                  </TD>
                  <TD className="text-zinc-300">{po.totalItems}</TD>
                  <TD className="text-zinc-400">
                    {new Date(po.createdAt).toLocaleDateString()}
                  </TD>
                  <TD className="text-right">
                    <div className="flex items-center justify-end gap-1 flex-wrap">
                      {available.map((action) => (
                        <Button
                          key={action.to}
                          variant={action.variant === 'danger' ? 'danger' : action.variant === 'primary' ? 'primary' : 'secondary'}
                          size="sm"
                          disabled={actionBusy !== null}
                          onClick={(e) => {
                            e.stopPropagation()
                            void changeStatus(po, action.to)
                          }}
                        >
                          {action.to === 'RECEIVED' && <CheckCircle className="h-3.5 w-3.5" />}
                          {action.to === 'CANCELLED' && <XCircle className="h-3.5 w-3.5" />}
                          {t(action.labelKey)}
                        </Button>
                      ))}
                    </div>
                  </TD>
                </TRow>
              )
            })}
            {items.length === 0 ? (
              <TRow>
                <TD colSpan={6} className="py-8 text-center text-zinc-400">
                  {t('procurement.noOrders')}
                </TD>
              </TRow>
            ) : null}
          </tbody>
        </Table>
      )}

      <Modal
        open={open}
        title={t('procurement.newPO')}
        description={t('procurement.modalDesc')}
        onClose={() => { setOpen(false); setSupplierName('') }}
        footer={
          <>
            <Button variant="secondary" onClick={() => { setOpen(false); setSupplierName('') }} disabled={busy}>
              {t('common.cancel')}
            </Button>
            <Button
              onClick={() => void create()}
              disabled={busy || supplierName.trim().length < 2}
            >
              {busy ? t('common.saving') : t('common.create')}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <div className="mb-1 text-sm font-medium text-zinc-200">{t('procurement.colSupplier')}</div>
            <Input
              value={supplierName}
              placeholder={t('procurement.supplierPlaceholder')}
              onChange={(e) => setSupplierName(e.target.value)}
              autoFocus
            />
            <div className="mt-1 text-xs text-zinc-500">{t('procurement.supplierHint')}</div>
          </div>
        </div>
      </Modal>
    </Card>
  )
}
