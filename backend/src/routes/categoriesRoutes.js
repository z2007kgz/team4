import { Router } from 'express'
import { z } from 'zod'

import { prisma } from '../lib/prisma.js'
import { requireAuth, requireRole } from '../middleware/requireAuth.js'

export const categoriesRouter = Router()

const CategoryCreateSchema = z.object({
  name: z.string().min(2).max(100),
})

categoriesRouter.get('/', requireAuth, async (req, res, next) => {
  try {
    const items = await prisma.category.findMany({
      orderBy: { name: 'asc' },
    })
    res.json({ items })
  } catch (e) {
    next(e)
  }
})

categoriesRouter.post('/', requireAuth, requireRole('Admin', 'Manager'), async (req, res, next) => {
  try {
    const body = CategoryCreateSchema.parse(req.body)
    const item = await prisma.category.create({ data: body })
    res.json({ item })
  } catch (e) {
    next(e)
  }
})
