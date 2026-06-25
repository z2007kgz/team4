import { Router } from 'express'
import { z } from 'zod'

import { prisma } from '../lib/prisma.js'
import { HttpError } from '../lib/httpError.js'
import { requireAuth, requireRole } from '../middleware/requireAuth.js'

export const procurementRouter = Router()

procurementRouter.get('/purchase-orders', requireAuth, async (_req, res) => {
  const items = await prisma.purchaseOrder.findMany({
    include: { supplier: { select: { id: true, name: true } }, items: true },
    orderBy: { createdAt: 'desc' },
    take: 100,
  })

  res.json({
    items: items.map((po) => ({
      id: po.id,
      code: po.code,
      status: po.status,
      createdAt: po.createdAt,
      supplier: po.supplier,
      totalItems: po.items.reduce((a, it) => a + it.qty, 0),
    })),
  })
})

procurementRouter.get('/purchase-orders/:id', requireAuth, async (req, res, next) => {
  try {
    const po = await prisma.purchaseOrder.findUnique({
      where: { id: req.params.id },
      include: {
        supplier: { select: { id: true, name: true, email: true, phone: true } },
        items: {
          include: {
            product: { select: { id: true, name: true, sku: true, unit: true } }
          }
        },
        createdBy: { select: { id: true, username: true } }
      }
    })

    if (!po) throw new HttpError(404, 'Purchase order not found')
    res.json({ item: po })
  } catch (e) {
    next(e)
  }
})

const CreatePOSchema = z.object({
  supplierName: z.string().min(2).max(200),
})

// Allow Staff to also create POs (they are "users" making purchase requests)
procurementRouter.post(
  '/purchase-orders',
  requireAuth,
  requireRole('Admin', 'Manager', 'Staff'),
  async (req, res, next) => {
    try {
      const body = CreatePOSchema.parse(req.body)
      const supplier = await prisma.supplier.upsert({
        where: { name: body.supplierName },
        create: { name: body.supplierName },
        update: {},
      })

      const count = await prisma.purchaseOrder.count()
      const code = `PO-${String(count + 1).padStart(4, '0')}`

      const po = await prisma.purchaseOrder.create({
        data: {
          code,
          supplierId: supplier.id,
          createdById: req.auth.sub,
        },
        include: { supplier: { select: { id: true, name: true } }, items: true },
      })

      req.app.get('io')?.emit('po:created', { id: po.id, code: po.code })
      res.json({
        item: {
          id: po.id,
          code: po.code,
          status: po.status,
          createdAt: po.createdAt,
          supplier: po.supplier,
          totalItems: 0,
        },
      })
    } catch (e) {
      next(e)
    }
  },
)

// Status transition rules by role:
// Staff:   DRAFT → SUBMITTED  (submit their own purchase request)
// Manager: SUBMITTED → APPROVED or CANCELLED
// Admin:   any transition including APPROVED → RECEIVED or CANCELLED
const StatusUpdateSchema = z.object({
  status: z.enum(['SUBMITTED', 'APPROVED', 'RECEIVED', 'CANCELLED']),
})

procurementRouter.patch(
  '/purchase-orders/:id/status',
  requireAuth,
  async (req, res, next) => {
    try {
      const { status } = StatusUpdateSchema.parse(req.body)
      const role = req.auth?.role

      const po = await prisma.purchaseOrder.findUnique({ where: { id: req.params.id } })
      if (!po) throw new HttpError(404, 'Purchase order not found')

      // Validate role-based transitions
      const allowedTransitions = {
        Staff: { DRAFT: ['SUBMITTED'] },
        Manager: { SUBMITTED: ['APPROVED', 'CANCELLED'], APPROVED: ['RECEIVED', 'CANCELLED'] },
        Admin: {
          DRAFT: ['SUBMITTED', 'CANCELLED'],
          SUBMITTED: ['APPROVED', 'CANCELLED'],
          APPROVED: ['RECEIVED', 'CANCELLED'],
        },
      }

      const roleTransitions = allowedTransitions[role] || {}
      const allowed = roleTransitions[po.status] || []

      if (!allowed.includes(status)) {
        throw new HttpError(403, `Cannot transition from ${po.status} to ${status} with role ${role}`)
      }

      const updated = await prisma.purchaseOrder.update({
        where: { id: po.id },
        data: {
          status,
          ...(status === 'RECEIVED' ? { receivedAt: new Date() } : {}),
        },
        include: { supplier: { select: { id: true, name: true } }, items: true },
      })

      req.app.get('io')?.emit('po:updated', { id: updated.id, status: updated.status })

      res.json({
        item: {
          id: updated.id,
          code: updated.code,
          status: updated.status,
          createdAt: updated.createdAt,
          supplier: updated.supplier,
          totalItems: updated.items.reduce((a, it) => a + it.qty, 0),
        },
      })
    } catch (e) {
      next(e)
    }
  },
)

const AddItemSchema = z.object({
  productId: z.string(),
  qty: z.coerce.number().int().min(1),
  price: z.coerce.number().min(0),
})

procurementRouter.post(
  '/purchase-orders/:id/items',
  requireAuth,
  requireRole('Admin', 'Manager', 'Staff'),
  async (req, res, next) => {
    try {
      const { productId, qty, price } = AddItemSchema.parse(req.body)

      const po = await prisma.purchaseOrder.findUnique({ where: { id: req.params.id } })
      if (!po) throw new HttpError(404, 'Purchase order not found')
      
      if (po.status !== 'DRAFT') {
        throw new HttpError(400, 'Cannot add items to a purchase order that is not in DRAFT status')
      }

      // Ensure product exists
      const product = await prisma.product.findUnique({ where: { id: productId } })
      if (!product) throw new HttpError(404, 'Product not found')

      const item = await prisma.purchaseItem.create({
        data: {
          purchaseOrderId: po.id,
          productId,
          qty,
          price,
        },
        include: {
          product: { select: { id: true, name: true, sku: true, unit: true } }
        }
      })

      req.app.get('io')?.emit('po:updated', { id: po.id })
      res.json({ item })
    } catch (e) {
      next(e)
    }
  }
)

procurementRouter.delete(
  '/purchase-orders/:id/items/:itemId',
  requireAuth,
  requireRole('Admin', 'Manager', 'Staff'),
  async (req, res, next) => {
    try {
      const po = await prisma.purchaseOrder.findUnique({ where: { id: req.params.id } })
      if (!po) throw new HttpError(404, 'Purchase order not found')
      
      if (po.status !== 'DRAFT') {
        throw new HttpError(400, 'Cannot remove items from a purchase order that is not in DRAFT status')
      }

      await prisma.purchaseItem.delete({
        where: { id: req.params.itemId }
      })

      req.app.get('io')?.emit('po:updated', { id: po.id })
      res.json({ success: true })
    } catch (e) {
      next(e)
    }
  }
)
