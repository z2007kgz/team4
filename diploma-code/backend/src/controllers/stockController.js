import { z } from 'zod';
import { createMovement, listMovements } from '../models/stockMovementModel.js';

const schema = z.object({
  productId: z.number().int(),
  type: z.enum(['income', 'outcome']),
  quantity: z.number().int().positive(),
});

export async function history(req, res, next) {
  try {
    const limit = req.query.limit ? Number(req.query.limit) : 50;
    const movements = await listMovements(limit);
    res.json({ movements });
  } catch (e) {
    next(e);
  }
}

export async function move(req, res, next) {
  try {
    const input = schema.parse(req.body);
    const movement = await createMovement(input);
    res.status(201).json({ movement });
  } catch (e) {
    next(e);
  }
}

