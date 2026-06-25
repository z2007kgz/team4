import { useEffect, useMemo, useState } from 'react'
import { Plus, Search, SlidersHorizontal, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'

import { api } from '../../lib/api'
import { Button } from '../../ui/primitives/Button'
import { Card, CardHeader } from '../../ui/primitives/Card'
import { Input } from '../../ui/primitives/Input'
import { Modal } from '../../ui/primitives/Modal'
import { Table, TD, TH, THead, TRow } from '../../ui/primitives/Table'
import { Skeleton } from '../../ui/primitives/Skeleton'

type Category = {
  id: string
  name: string
}

type Product = {
  id: string
  name: string
  sku: string
  categoryId?: string | null
  category?: Category | null
  unit: string
  minQty: number
  active: boolean
  stocks?: { qty: number }[]
}

type Warehouse = {
  id: string
  name: string
}

export function ProductsPage() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [query, setQuery] = useState('')
  const [onlyActive, setOnlyActive] = useState(true)
  const [sort, setSort] = useState<{ key: 'name' | 'sku' | 'minQty'; dir: 'asc' | 'desc' }>({
    key: 'name',
    dir: 'asc',
  })

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [form, setForm] = useState({ name: '', sku: '', unit: 'pcs', minQty: 0, categoryId: '', qty: 0, warehouseId: '' })
  const [busy, setBusy] = useState(false)

  const [deleting, setDeleting] = useState<Product | null>(null)
  const [isNewCategory, setIsNewCategory] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState('')

  async function load() {
    setLoading(true)
    try {
      const [res, catRes, whRes] = await Promise.all([
        api.get('/products', {
          params: { q: query || undefined, active: onlyActive ? 'true' : undefined },
        }),
        api.get('/categories').catch(() => ({ data: { items: [] } })),
        api.get('/warehouses').catch(() => ({ data: { items: [] } }))
      ])
      setItems(res.data.items)
      setCategories(catRes.data.items || [])
      setWarehouses(whRes.data.items || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, onlyActive])

  const filteredSorted = useMemo(() => {
    const data = [...items]
    data.sort((a, b) => {
      const av = a[sort.key]
      const bv = b[sort.key]
      const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true })
      return sort.dir === 'asc' ? cmp : -cmp
    })
    return data
  }, [items, sort])

  function startCreate() {
    setEditing(null)
    setForm({ name: '', sku: '', unit: 'pcs', minQty: 0, categoryId: '', qty: 0, warehouseId: warehouses[0]?.id || '' })
    setIsNewCategory(false)
    setNewCategoryName('')
    setOpen(true)
  }

  function startEdit(p: Product) {
    setEditing(p)
    const totalQty = p.stocks?.reduce((acc, s) => acc + s.qty, 0) || 0
    setForm({ name: p.name, sku: p.sku, unit: p.unit, minQty: p.minQty, categoryId: p.categoryId || '', qty: totalQty, warehouseId: warehouses[0]?.id || '' })
    setIsNewCategory(false)
    setNewCategoryName('')
    setOpen(true)
  }

  async function saveCategory() {
    if (!newCategoryName.trim()) return
    setBusy(true)
    try {
      const res = await api.post('/categories', { name: newCategoryName.trim() })
      setCategories((prev) => [...prev, res.data.item].sort((a, b) => a.name.localeCompare(b.name)))
      setForm((f) => ({ ...f, categoryId: res.data.item.id }))
      setIsNewCategory(false)
      setNewCategoryName('')
      toast.success('Category created')
    } catch (err: any) {
      toast.error('Could not create category', { description: err?.response?.data?.message ?? err?.message })
    } finally {
      setBusy(false)
    }
  }

  async function save() {
    setBusy(true)
    try {
      const payload = { 
        ...form, 
        categoryId: form.categoryId || null,
        stockAdjustment: form.warehouseId ? { qty: form.qty, warehouseId: form.warehouseId } : undefined
      }
      if (editing) {
        await api.put(`/products/${editing.id}`, payload)
        toast.success(t('products.updated'))
      } else {
        await api.post('/products', payload)
        toast.success(t('products.created'))
      }
      setOpen(false)
      await load()
    } catch (err: any) {
      toast.error('Could not save', { description: err?.response?.data?.message ?? err?.message })
    } finally {
      setBusy(false)
    }
  }

  async function remove(hard: boolean) {
    if (!deleting) return
    setBusy(true)
    try {
      await api.delete(`/products/${deleting.id}${hard ? '?hard=true' : ''}`)
      toast.success(hard ? t('products.deletePermanently') : t('products.archive'))
      setDeleting(null)
      await load()
    } catch (err: any) {
      toast.error('Could not delete', { description: err?.response?.data?.message ?? err?.message })
      setDeleting(null)
    } finally {
      setBusy(false)
    }
  }

  async function restore(p: Product) {
    setBusy(true)
    try {
      await api.put(`/products/${p.id}`, { active: true })
      toast.success('Restored successfully')
      await load()
    } catch (err: any) {
      toast.error('Could not restore', { description: err?.response?.data?.message ?? err?.message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader
          title={t('products.title')}
          subtitle={t('products.subtitle')}
          right={
            <Button onClick={startCreate}>
              <Plus className="h-4 w-4" />
              New
            </Button>
          }
        />

        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="flex-1">
            <Input
              icon={<Search className="h-4 w-4" />}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('common.search')}
            />
          </div>
          <Button
            variant="secondary"
            onClick={() => setOnlyActive((v) => !v)}
            title="Filter"
          >
            <SlidersHorizontal className="h-4 w-4" />
            {onlyActive ? t('products.activeOnly') : t('products.all')}
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              setSort((s) => ({ ...s, dir: s.dir === 'asc' ? 'desc' : 'asc' }))
            }
            title="Sort direction"
          >
            Sort: {sort.key} ({sort.dir})
          </Button>
        </div>

        <div className="mt-4">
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
                  <TH
                    className="cursor-pointer"
                    onClick={() =>
                      setSort((s) => ({
                        key: 'name',
                        dir: s.key === 'name' && s.dir === 'asc' ? 'desc' : 'asc',
                      }))
                    }
                  >
                    {t('products.colName')}
                  </TH>
                  <TH
                    className="cursor-pointer"
                    onClick={() =>
                      setSort((s) => ({
                        key: 'sku',
                        dir: s.key === 'sku' && s.dir === 'asc' ? 'desc' : 'asc',
                      }))
                    }
                  >
                    SKU
                  </TH>
                  <TH>{t('products.colCategory')}</TH>
                  <TH>{t('products.colUnit')}</TH>
                  <TH>{t('products.colQty', 'Total Qty')}</TH>
                  <TH
                    className="cursor-pointer"
                    onClick={() =>
                      setSort((s) => ({
                        key: 'minQty',
                        dir: s.key === 'minQty' && s.dir === 'asc' ? 'desc' : 'asc',
                      }))
                    }
                  >
                    {t('products.colMinQty')}
                  </TH>
                  <TH className="w-32 text-right">{t('common.actions')}</TH>
                </TRow>
              </THead>
              <tbody>
                {filteredSorted.map((p) => (
                  <TRow
                    key={p.id}
                    className={!p.active ? 'opacity-50 grayscale' : ''}
                    onClick={(e) => {
                      const target = e.target as HTMLElement
                      if (target.closest('button')) return
                      startEdit(p)
                    }}
                  >
                    <TD className="font-medium text-zinc-50">
                      {p.name}
                      {!p.active && (
                        <span className="ml-2 inline-flex items-center rounded-full bg-rose-500/10 px-2 py-0.5 text-xs font-medium text-rose-500 ring-1 ring-inset ring-rose-500/20">
                          {t('products.inactive', 'Inactive')}
                        </span>
                      )}
                    </TD>
                    <TD className="text-zinc-300">{p.sku}</TD>
                    <TD className="text-zinc-300">{p.category?.name ?? '—'}</TD>
                    <TD className="text-zinc-300">{p.unit}</TD>
                    <TD className="text-zinc-300">
                      {p.stocks?.reduce((acc, s) => acc + s.qty, 0) || 0}
                    </TD>
                    <TD className="text-zinc-300">{p.minQty}</TD>
                    <TD className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        title={p.active ? t('common.delete') : t('common.restore', 'Restore')}
                        onClick={(e) => {
                          e.stopPropagation()
                          if (p.active) {
                            setDeleting(p)
                          } else {
                            void restore(p)
                          }
                        }}
                      >
                        <Trash2 className="h-4 w-4 text-rose-300" />
                      </Button>
                    </TD>
                  </TRow>
                ))}
                {filteredSorted.length === 0 ? (
                  <TRow>
                    <TD className="py-8 text-center text-zinc-400" colSpan={6}>
                      {t('products.noProducts')}
                    </TD>
                  </TRow>
                ) : null}
              </tbody>
            </Table>
          )}
        </div>
      </Card>

      <Modal
        open={open}
        title={editing ? t('products.editProduct') : t('products.newProduct')}
        description={t('products.modalDesc')}
        onClose={() => setOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)} disabled={busy}>
              {t('common.cancel')}
            </Button>
            <Button onClick={() => void save()} disabled={busy || form.name.trim().length < 2}>
              {busy ? t('common.saving') : t('common.save')}
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="md:col-span-2">
            <div className="mb-1 text-sm font-medium text-zinc-200">{t('products.colName')}</div>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <div className="mb-1 text-sm font-medium text-zinc-200">SKU</div>
            <Input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
          </div>
          <div>
            <div className="mb-1 text-sm font-medium text-zinc-200">{t('products.colCategory')}</div>
            {isNewCategory ? (
              <div className="flex gap-2">
                <Input
                  className="flex-1"
                  placeholder="Category Name"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                />
                <Button onClick={() => void saveCategory()} disabled={busy}>Save</Button>
                <Button variant="ghost" onClick={() => setIsNewCategory(false)}>Cancel</Button>
              </div>
            ) : (
              <div className="flex gap-2">
                <div className="group relative flex flex-1 items-center rounded-2xl border border-white/10 bg-white/5 px-3 py-2.5 backdrop-blur-glass transition focus-within:glow-ring shadow-[0_0_0_1px_rgba(255,255,255,0.04)]">
                  <select
                    className="w-full appearance-none bg-transparent text-sm text-zinc-100 outline-none"
                    value={form.categoryId}
                    onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                  >
                    <option value="" className="bg-zinc-800 text-zinc-400">None</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id} className="bg-zinc-800 text-zinc-100">
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <Button variant="secondary" onClick={() => setIsNewCategory(true)}><Plus className="h-4 w-4" /></Button>
              </div>
            )}
          </div>
          <div>
            <div className="mb-1 text-sm font-medium text-zinc-200">{t('products.colUnit')}</div>
            <Input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
          </div>
          <div>
            <div className="mb-1 text-sm font-medium text-zinc-200">{t('products.colMinQty')}</div>
            <Input
              type="number"
              value={String(form.minQty)}
              onChange={(e) => setForm({ ...form, minQty: Number(e.target.value || 0) })}
            />
          </div>
          <div>
            <div className="mb-1 text-sm font-medium text-zinc-200">{t('products.colQty', 'Total Quantity')}</div>
            <Input
              type="number"
              value={String(form.qty)}
              onChange={(e) => setForm({ ...form, qty: Number(e.target.value || 0) })}
            />
          </div>
          <div>
            <div className="mb-1 text-sm font-medium text-zinc-200">{t('products.warehouse', 'Target Warehouse')}</div>
            <div className="group relative flex flex-1 items-center rounded-2xl border border-white/10 bg-white/5 px-3 py-2.5 backdrop-blur-glass transition focus-within:glow-ring shadow-[0_0_0_1px_rgba(255,255,255,0.04)]">
              <select
                className="w-full appearance-none bg-transparent text-sm text-zinc-100 outline-none"
                value={form.warehouseId}
                onChange={(e) => setForm({ ...form, warehouseId: e.target.value })}
              >
                <option value="" className="bg-zinc-800 text-zinc-400">{t('products.selectWarehouse', 'Select Warehouse...')}</option>
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id} className="bg-zinc-800 text-zinc-100">
                    {w.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        open={!!deleting}
        title={t('common.delete')}
        description={deleting ? t('products.whatToDo', { name: deleting.name }) : ''}
        onClose={() => setDeleting(null)}
        footer={
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setDeleting(null)} disabled={busy}>
              {t('common.cancel')}
            </Button>
            <Button onClick={() => void remove(false)} disabled={busy} className="bg-orange-500 hover:bg-orange-600 text-white">
              {t('products.archive')}
            </Button>
            <Button onClick={() => void remove(true)} disabled={busy} className="bg-rose-500 hover:bg-rose-600 text-white">
              {t('products.deletePermanently')}
            </Button>
          </div>
        }
      >
        <div className="text-zinc-300 space-y-2">
          <p><strong>{t('products.archive')}:</strong> {t('products.archiveDesc').split(': ')[1] || t('products.archiveDesc')}</p>
          <p><strong>{t('products.deletePermanently')}:</strong> {t('products.deletePermanentlyDesc').split(': ')[1] || t('products.deletePermanentlyDesc')}</p>
        </div>
      </Modal>
    </div>
  )
}

