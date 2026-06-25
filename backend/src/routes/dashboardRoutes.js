import { Router } from 'express'

import { prisma } from '../lib/prisma.js'
import { requireAuth } from '../middleware/requireAuth.js'

export const dashboardRouter = Router()

dashboardRouter.get('/summary', requireAuth, async (_req, res) => {
  const [products, warehouses, openPOs] = await Promise.all([
    prisma.product.count({ where: { active: true } }),
    prisma.warehouse.count(),
    prisma.purchaseOrder.count({
      where: { status: { in: ['DRAFT', 'SUBMITTED', 'APPROVED'] } },
    }),
  ])

  const allProducts = await prisma.product.findMany({
    include: { stocks: true },
    take: 500,
  })
  const lowStock = allProducts.filter((p) => {
    const total = p.stocks.reduce((a, s) => a + s.qty, 0)
    return total <= p.minQty
  }).length

  const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000)
  const movements = await prisma.stockMovement.findMany({
    where: { createdAt: { gte: since } },
    select: { createdAt: true },
  })

  const byDay = new Map()
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000)
    const key = d.toISOString().slice(0, 10)
    byDay.set(key, 0)
  }
  for (const m of movements) {
    const key = m.createdAt.toISOString().slice(0, 10)
    byDay.set(key, (byDay.get(key) || 0) + 1)
  }

  const trend = [...byDay.entries()].map(([day, movements]) => ({ day: day.slice(5), movements }))

  res.json({
    totals: { products, warehouses, openPOs, lowStock },
    trend,
  })
})

