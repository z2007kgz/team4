import { z } from 'zod';
import { createSupplier, deleteSupplier, listSuppliers, updateSupplier } from '../models/supplierModel.js';

const schema = z.object({
  name: z.string().min(2),
  phone: z.string().optional().nullable(),
  email: z.string().email().optional().nullable(),
});

export async function getAll(_req, res, next) {
  try {
    const suppliers = await listSuppliers();
    res.json({ suppliers });
  } catch (e) {
    next(e);
  }
}

export async function create(req, res, next) {
  try {
    const input = schema.parse(req.body);
    const supplier = await createSupplier(input);
    res.status(201).json({ supplier });
  } catch (e) {
    next(e);
  }
}

export async function update(req, res, next) {
  try {
    const id = Number(req.params.id);
    const input = schema.parse(req.body);
    const supplier = await updateSupplier(id, input);
    if (!supplier) return res.status(404).json({ message: 'Not found' });
    res.json({ supplier });
  } catch (e) {
    next(e);
  }
}

export async function remove(req, res, next) {
  try {
    const id = Number(req.params.id);
    const ok = await deleteSupplier(id);
    if (!ok) return res.status(404).json({ message: 'Not found' });
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
}

