import { Router } from 'express'
import { z } from 'zod'

import { prisma } from '../lib/prisma.js'
import { HttpError } from '../lib/httpError.js'
import { requireAuth, requireRole } from '../middleware/requireAuth.js'

export const productsRouter = Router()

const ProductCreateSchema = z.object({
  name: z.string().min(2).max(200),
  sku: z.string().min(2).max(64),
  unit: z.string().min(1).max(20).default('pcs'),
  minQty: z.coerce.number().int().min(0).default(0),
  categoryId: z.string().optional().nullable(),
  stockAdjustment: z.object({
    qty: z.coerce.number().int().min(0),
    warehouseId: z.string().min(1)
  }).optional().nullable()
})

const ProductUpdateSchema = ProductCreateSchema.partial().extend({
  active: z.boolean().optional(),
})

/**
 * @openapi
 * /api/products:
 *   get:
 *     summary: List products
 *     tags: [Products]
 *     security: [{ bearerAuth: [] }]
 */
productsRouter.get('/', requireAuth, async (req, res) => {
  const q = String(req.query.q || '').trim()
  const active = req.query.active === 'true' ? true : req.query.active === 'false' ? false : undefined

  const items = await prisma.product.findMany({
    where: {
      active,
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: 'insensitive' } },
              { sku: { contains: q, mode: 'insensitive' } },
            ],
          }
        : {}),
    },
    include: { category: true, stocks: true },
    orderBy: { createdAt: 'desc' },
    take: 200,
  })

  res.json({ items })
})

productsRouter.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const item = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: { category: true, stocks: true },
    })
    if (!item) throw new HttpError(404, 'Product not found')
    res.json({ item })
  } catch (e) {
    next(e)
  }
})

productsRouter.post('/', requireAuth, requireRole('Admin', 'Manager'), async (req, res, next) => {
  try {
    const { stockAdjustment, ...productData } = ProductCreateSchema.parse(req.body)
    
    const item = await prisma.$transaction(async (tx) => {
      const product = await tx.product.create({ data: productData })
      
      if (stockAdjustment && stockAdjustment.qty > 0 && stockAdjustment.warehouseId) {
        await tx.stock.create({
          data: {
            productId: product.id,
            warehouseId: stockAdjustment.warehouseId,
            qty: stockAdjustment.qty
          }
        })
        
        await tx.stockMovement.create({
          data: {
            type: 'IN',
            productId: product.id,
            qty: stockAdjustment.qty,
            toWarehouseId: stockAdjustment.warehouseId,
            userId: req.auth.sub,
            note: 'Initial stock on creation'
          }
        })
      }
      return product
    })
    
    req.app.get('io')?.emit('product:created', { id: item.id, sku: item.sku })
    res.json({ item })
  } catch (e) {
    next(e)
  }
})

productsRouter.put('/:id', requireAuth, requireRole('Admin', 'Manager'), async (req, res, next) => {
  try {
    const { stockAdjustment, ...productData } = ProductUpdateSchema.parse(req.body)
    
    const item = await prisma.$transaction(async (tx) => {
      const product = await tx.product.update({ where: { id: req.params.id }, data: productData })
      
      if (stockAdjustment && stockAdjustment.warehouseId) {
        const currentStock = await tx.stock.findUnique({
          where: { productId_warehouseId: { productId: product.id, warehouseId: stockAdjustment.warehouseId } }
        })
        const currentQty = currentStock?.qty || 0
        const diff = stockAdjustment.qty - currentQty
        
        if (diff !== 0) {
          await tx.stock.upsert({
            where: { productId_warehouseId: { productId: product.id, warehouseId: stockAdjustment.warehouseId } },
            create: { productId: product.id, warehouseId: stockAdjustment.warehouseId, qty: stockAdjustment.qty },
            update: { qty: stockAdjustment.qty }
          })
          
          await tx.stockMovement.create({
            data: {
              type: diff > 0 ? 'IN' : 'OUT',
              productId: product.id,
              qty: Math.abs(diff),
              ...(diff > 0 ? { toWarehouseId: stockAdjustment.warehouseId } : { fromWarehouseId: stockAdjustment.warehouseId }),
              userId: req.auth.sub,
              note: 'Manual stock adjustment from products page'
            }
          })
        }
      }
      return product
    })
    
    req.app.get('io')?.emit('product:updated', { id: item.id })
    res.json({ item })
  } catch (e) {
    next(e)
  }
})

productsRouter.delete('/:id', requireAuth, requireRole('Admin', 'Manager'), async (req, res, next) => {
  try {
    const hard = req.query.hard === 'true'
    
    if (hard) {
      await prisma.product.delete({
        where: { id: req.params.id }
      })
      req.app.get('io')?.emit('product:deleted', { id: req.params.id })
      return res.json({ ok: true, message: 'Product permanently deleted' })
    } else {
      await prisma.product.update({
        where: { id: req.params.id },
        data: { active: false },
      })
      req.app.get('io')?.emit('product:updated', { id: req.params.id })
      return res.json({ ok: true, message: 'Product deactivated' })
    }
  } catch (e) {
    if (e.code === 'P2003') {
      return res.status(400).json({ message: 'Cannot permanently delete this product because it has stock or movement history. You can only archive it.' })
    }
    next(e)
  }
})

