import { z } from 'zod';
import { createCategory, listCategories } from '../models/categoryModel.js';

const schema = z.object({ name: z.string().min(2) });

export async function getAll(_req, res, next) {
  try {
    const categories = await listCategories();
    res.json({ categories });
  } catch (e) {
    next(e);
  }
}

export async function create(req, res, next) {
  try {
    const input = schema.parse(req.body);
    const category = await createCategory(input.name);
    res.status(201).json({ category });
  } catch (e) {
    next(e);
  }
}

