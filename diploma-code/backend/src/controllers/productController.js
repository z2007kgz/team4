import { z } from 'zod';
import {
  createProduct,
  deleteProduct,
  listLowStock,
  listProducts,
  totalStockQuantity,
  updateProduct,
} from '../models/productModel.js';

const productSchema = z.object({
  name: z.string().min(2),
  categoryId: z.number().int().nullable().optional(),
  quantity: z.number().int().min(0).optional(),
  price: z.number().nonnegative().optional(),
  minQuantity: z.number().int().min(0).optional(),
});

export async function getAll(_req, res, next) {
  try {
    const data = await listProducts();
    res.json({ products: data });
  } catch (e) {
    next(e);
  }
}

export async function create(req, res, next) {
  try {
    const input = productSchema.parse(req.body);
    const created = await createProduct(input);
    res.status(201).json({ product: created });
  } catch (e) {
    next(e);
  }
}

export async function update(req, res, next) {
  try {
    const id = Number(req.params.id);
    const input = productSchema.parse(req.body);
    const updated = await updateProduct(id, input);
    if (!updated) return res.status(404).json({ message: 'Not found' });
    res.json({ product: updated });
  } catch (e) {
    next(e);
  }
}

export async function remove(req, res, next) {
  try {
    const id = Number(req.params.id);
    const ok = await deleteProduct(id);
    if (!ok) return res.status(404).json({ message: 'Not found' });
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
}

export async function lowStock(_req, res, next) {
  try {
    const data = await listLowStock();
    res.json({ products: data });
  } catch (e) {
    next(e);
  }
}

export async function totals(_req, res, next) {
  try {
    const total = await totalStockQuantity();
    res.json({ totalStockQuantity: total });
  } catch (e) {
    next(e);
  }
}

