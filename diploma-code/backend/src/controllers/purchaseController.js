import { z } from 'zod';
import { createPurchaseOrder, getPurchaseItems, listPurchaseOrders } from '../models/purchaseOrderModel.js';

const createSchema = z.object({
  supplierId: z.number().int(),
  status: z.string().min(1).optional(),
  items: z
    .array(
      z.object({
        productId: z.number().int(),
        quantity: z.number().int().positive(),
        price: z.number().nonnegative().optional(),
      })
    )
    .optional(),
});

export async function getAll(_req, res, next) {
  try {
    const orders = await listPurchaseOrders();
    res.json({ purchaseOrders: orders });
  } catch (e) {
    next(e);
  }
}

export async function create(req, res, next) {
  try {
    const input = createSchema.parse(req.body);
    const order = await createPurchaseOrder(input);
    res.status(201).json({ purchaseOrder: order });
  } catch (e) {
    next(e);
  }
}

export async function items(req, res, next) {
  try {
    const purchaseId = Number(req.params.id);
    const data = await getPurchaseItems(purchaseId);
    res.json({ items: data });
  } catch (e) {
    next(e);
  }
}

