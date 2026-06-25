import { Router } from 'express'

import { prisma } from '../lib/prisma.js'
import { requireAuth } from '../middleware/requireAuth.js'

export const reportsRouter = Router()

reportsRouter.get('/overview', requireAuth, async (_req, res) => {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)

  const [movements, products, openPOs] = await Promise.all([
    prisma.stockMovement.findMany({
      where: { createdAt: { gte: since } },
      include: { product: { select: { name: true } } },
      take: 5000,
    }),
    prisma.product.findMany({
      where: { active: true },
      include: { stocks: true },
      take: 500,
    }),
    prisma.purchaseOrder.count({
      where: { status: { in: ['DRAFT', 'SUBMITTED', 'APPROVED'] } },
    }),
  ])

  const byType = { IN: 0, OUT: 0, TRANSFER: 0 }
  const byProduct = new Map()
  const byDay = new Map()

  for (let i = 29; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000)
    byDay.set(d.toISOString().slice(0, 10), 0)
  }

  for (const m of movements) {
    byType[m.type] = (byType[m.type] || 0) + 1
    const name = m.product.name
    byProduct.set(name, (byProduct.get(name) || 0) + 1)
    const key = m.createdAt.toISOString().slice(0, 10)
    if (byDay.has(key)) {
      byDay.set(key, byDay.get(key) + 1)
    }
  }

  const topProducts = [...byProduct.entries()]
    .map(([name, count]) => ({ name, movements: count }))
    .sort((a, b) => b.movements - a.movements)
    .slice(0, 10)

  const lowStock = products
    .map((p) => {
      const qty = p.stocks.reduce((a, s) => a + s.qty, 0)
      return { name: p.name, sku: p.sku, qty, minQty: p.minQty }
    })
    .filter((p) => p.qty <= p.minQty)
    .sort((a, b) => a.qty - b.qty)
    .slice(0, 20)

  const trend = [...byDay.entries()].map(([day, count]) => ({
    day: day.slice(5),
    movements: count,
  }))

  const movementByType = [
    { type: 'IN', count: byType.IN },
    { type: 'OUT', count: byType.OUT },
    { type: 'TRANSFER', count: byType.TRANSFER },
  ]

  res.json({
    summary: {
      movementsLast30Days: movements.length,
      lowStock: lowStock.length,
      openPOs,
      inCount: byType.IN,
      outCount: byType.OUT,
      transferCount: byType.TRANSFER,
    },
    trend,
    movementByType,
    topProducts,
    lowStock,
  })
})
