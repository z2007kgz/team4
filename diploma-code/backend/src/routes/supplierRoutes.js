import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { create, getAll, remove, update } from '../controllers/supplierController.js';

export const supplierRouter = Router();

supplierRouter.get('/', requireAuth, getAll);
supplierRouter.post('/', requireAuth, requireRole('admin'), create);
supplierRouter.put('/:id', requireAuth, requireRole('admin'), update);
supplierRouter.delete('/:id', requireAuth, requireRole('admin'), remove);

