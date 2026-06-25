import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'

import { api } from '../../lib/api'
import { Button } from '../../ui/primitives/Button'
import { Card, CardHeader } from '../../ui/primitives/Card'
import { Modal } from '../../ui/primitives/Modal'
import { Input } from '../../ui/primitives/Input'
import { Table, TD, TH, THead, TRow } from '../../ui/primitives/Table'
import { Skeleton } from '../../ui/primitives/Skeleton'

type Warehouse = { id: string; name: string; code: string; location?: string | null }

export function WarehousesPage() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState<Warehouse[]>([])
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [form, setForm] = useState({ name: '', code: '', location: '' })
  const [deleting, setDeleting] = useState<Warehouse | null>(null)

  async function load() {
    setLoading(true)
    try {
      const res = await api.get('/warehouses')
      setItems(res.data.items)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  async function create() {
    setBusy(true)
    try {
      await api.post('/warehouses', form)
      toast.success(t('warehouses.created'))
      setOpen(false)
      setForm({ name: '', code: '', location: '' })
      await load()
    } catch (err: any) {
      toast.error('Could not create', { description: err?.response?.data?.message ?? err?.message })
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    if (!deleting) return
    setBusy(true)
    try {
      await api.delete(`/warehouses/${deleting.id}`)
      toast.success('Warehouse deleted successfully')
      setDeleting(null)
      await load()
    } catch (err: any) {
      toast.error('Could not delete', { description: err?.response?.data?.message ?? err?.message })
      setDeleting(null)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card>
      <CardHeader
        title={t('warehouses.title')}
        subtitle={t('warehouses.subtitle')}
        right={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            New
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
              <TH>{t('warehouses.colName')}</TH>
              <TH>{t('warehouses.colCode')}</TH>
              <TH>{t('warehouses.colLocation')}</TH>
              <TH className="w-10"></TH>
            </TRow>
          </THead>
          <tbody>
            {items.map((w) => (
              <TRow key={w.id}>
                <TD className="font-medium text-zinc-50">{w.name}</TD>
                <TD className="text-zinc-300">{w.code}</TD>
                <TD className="text-zinc-300">{w.location ?? '—'}</TD>
                <TD>
                  <Button variant="ghost" size="sm" onClick={() => setDeleting(w)} className="text-rose-400 hover:text-rose-300 hover:bg-rose-400/10">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TD>
              </TRow>
            ))}
            {items.length === 0 ? (
              <TRow>
                <TD colSpan={3} className="py-8 text-center text-zinc-400">
                  {t('warehouses.noWarehouses')}
                </TD>
              </TRow>
            ) : null}
          </tbody>
        </Table>
      )}

      <Modal
        open={open}
        title={t('warehouses.newWarehouse')}
        description={t('warehouses.modalDesc')}
        onClose={() => setOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)} disabled={busy}>
              {t('common.cancel')}
            </Button>
            <Button onClick={() => void create()} disabled={busy || form.name.length < 2}>
              {busy ? t('warehouses.creating') : t('warehouses.create')}
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="md:col-span-2">
            <div className="mb-1 text-sm font-medium text-zinc-200">{t('warehouses.colName')}</div>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <div className="mb-1 text-sm font-medium text-zinc-200">{t('warehouses.colCode')}</div>
            <Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
          </div>
          <div>
            <div className="mb-1 text-sm font-medium text-zinc-200">{t('warehouses.colLocation')}</div>
            <Input
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </div>
        </div>
      </Modal>

      <Modal
        open={!!deleting}
        title={t('common.delete')}
        description={deleting ? `Are you sure you want to delete warehouse "${deleting.name}"?` : ''}
        onClose={() => setDeleting(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleting(null)} disabled={busy}>
              {t('common.cancel')}
            </Button>
            <Button onClick={() => void remove()} disabled={busy} className="bg-rose-500 hover:bg-rose-600 text-white">
              {t('common.delete')}
            </Button>
          </>
        }
      >
        <div className="text-zinc-300">
          This action cannot be undone. All stocks must be empty before deleting.
        </div>
      </Modal>
    </Card>
  )
}

