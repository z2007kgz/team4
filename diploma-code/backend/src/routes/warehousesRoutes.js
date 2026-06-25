import { Router } from 'express'
import { z } from 'zod'

import { prisma } from '../lib/prisma.js'
import { requireAuth, requireRole } from '../middleware/requireAuth.js'

export const warehousesRouter = Router()

const WarehouseCreateSchema = z.object({
  name: z.string().min(2).max(200),
  code: z.string().min(2).max(32),
  location: z.string().max(200).optional().or(z.literal('')).transform((v) => (v ? v : null)),
})

warehousesRouter.get('/', requireAuth, async (_req, res) => {
  const items = await prisma.warehouse.findMany({ orderBy: { createdAt: 'desc' }, take: 200 })
  res.json({ items })
})

warehousesRouter.post('/', requireAuth, requireRole('Admin', 'Manager'), async (req, res, next) => {
  try {
    const body = WarehouseCreateSchema.parse(req.body)
    const item = await prisma.warehouse.create({ data: body })
    req.app.get('io')?.emit('warehouse:created', { id: item.id, code: item.code })
    res.json({ item })
  } catch (e) {
    next(e)
  }
})

warehousesRouter.delete('/:id', requireAuth, requireRole('Admin', 'Manager'), async (req, res, next) => {
  try {
    const { id } = req.params
    await prisma.warehouse.delete({ where: { id } })
    res.json({ success: true })
  } catch (e) {
    if (e.code === 'P2003') {
      return res.status(400).json({ message: 'Cannot delete warehouse because it is currently in use (has stock or historical movements).' })
    }
    next(e)
  }
})

