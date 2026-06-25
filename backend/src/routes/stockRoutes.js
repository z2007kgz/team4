import { Router } from 'express'
import { z } from 'zod'

import { prisma } from '../lib/prisma.js'
import { HttpError } from '../lib/httpError.js'
import { requireAuth, requireRole } from '../middleware/requireAuth.js'

export const stockRouter = Router()

stockRouter.get('/movements', requireAuth, async (_req, res) => {
  const items = await prisma.stockMovement.findMany({
    include: {
      product: { select: { id: true, name: true, sku: true } },
      fromWarehouse: { select: { id: true, code: true } },
      toWarehouse: { select: { id: true, code: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 200,
  })
  res.json({ items })
})

const InOutSchema = z.object({
  productId: z.string().min(1),
  warehouseId: z.string().min(1),
  qty: z.coerce.number().int().positive(),
  note: z.string().max(500).optional(),
})

stockRouter.post('/in', requireAuth, requireRole('Admin', 'Manager', 'Staff'), async (req, res, next) => {
  try {
    const body = InOutSchema.parse(req.body)
    const userId = req.auth.sub

    const result = await prisma.$transaction(async (tx) => {
      const stock = await tx.stock.upsert({
        where: { productId_warehouseId: { productId: body.productId, warehouseId: body.warehouseId } },
        create: { productId: body.productId, warehouseId: body.warehouseId, qty: body.qty },
        update: { qty: { increment: body.qty } },
      })
      const movement = await tx.stockMovement.create({
        data: {
          type: 'IN',
          productId: body.productId,
          qty: body.qty,
          toWarehouseId: body.warehouseId,
          userId,
          note: body.note,
        },
      })
      return { stock, movement }
    })

    req.app.get('io')?.emit('stock:movement', { type: 'IN', productId: body.productId, qty: body.qty })
    res.json(result)
  } catch (e) {
    next(e)
  }
})

stockRouter.post('/out', requireAuth, requireRole('Admin', 'Manager', 'Staff'), async (req, res, next) => {
  try {
    const body = InOutSchema.parse(req.body)
    const userId = req.auth.sub

    const result = await prisma.$transaction(async (tx) => {
      const current = await tx.stock.findUnique({
        where: { productId_warehouseId: { productId: body.productId, warehouseId: body.warehouseId } },
      })
      if (!current || current.qty < body.qty) throw new HttpError(400, 'Insufficient stock')

      const stock = await tx.stock.update({
        where: { id: current.id },
        data: { qty: { decrement: body.qty } },
      })
      const movement = await tx.stockMovement.create({
        data: {
          type: 'OUT',
          productId: body.productId,
          qty: body.qty,
          fromWarehouseId: body.warehouseId,
          userId,
          note: body.note,
        },
      })
      return { stock, movement }
    })

    req.app.get('io')?.emit('stock:movement', { type: 'OUT', productId: body.productId, qty: body.qty })
    res.json(result)
  } catch (e) {
    next(e)
  }
})

const TransferSchema = z.object({
  productId: z.string().min(1),
  fromWarehouseId: z.string().min(1),
  toWarehouseId: z.string().min(1),
  qty: z.coerce.number().int().positive(),
  note: z.string().max(500).optional(),
})

stockRouter.post('/transfer', requireAuth, requireRole('Admin', 'Manager', 'Staff'), async (req, res, next) => {
  try {
    const body = TransferSchema.parse(req.body)
    if (body.fromWarehouseId === body.toWarehouseId) throw new HttpError(400, 'Warehouses must differ')
    const userId = req.auth.sub

    const result = await prisma.$transaction(async (tx) => {
      const from = await tx.stock.findUnique({
        where: { productId_warehouseId: { productId: body.productId, warehouseId: body.fromWarehouseId } },
      })
      if (!from || from.qty < body.qty) throw new HttpError(400, 'Insufficient stock')

      const fromStock = await tx.stock.update({
        where: { id: from.id },
        data: { qty: { decrement: body.qty } },
      })

      const toStock = await tx.stock.upsert({
        where: { productId_warehouseId: { productId: body.productId, warehouseId: body.toWarehouseId } },
        create: { productId: body.productId, warehouseId: body.toWarehouseId, qty: body.qty },
        update: { qty: { increment: body.qty } },
      })

      const movement = await tx.stockMovement.create({
        data: {
          type: 'TRANSFER',
          productId: body.productId,
          qty: body.qty,
          fromWarehouseId: body.fromWarehouseId,
          toWarehouseId: body.toWarehouseId,
          userId,
          note: body.note,
        },
      })

      return { fromStock, toStock, movement }
    })

    req.app.get('io')?.emit('stock:movement', { type: 'TRANSFER', productId: body.productId, qty: body.qty })
    res.json(result)
  } catch (e) {
    next(e)
  }
})

