import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { create, getAll, lowStock, remove, totals, update } from '../controllers/productController.js';

export const productRouter = Router();

productRouter.get('/', requireAuth, getAll);
productRouter.get('/low-stock', requireAuth, lowStock);
productRouter.get('/totals', requireAuth, totals);

// admin-only mutations
productRouter.post('/', requireAuth, requireRole('admin'), create);
productRouter.put('/:id', requireAuth, requireRole('admin'), update);
productRouter.delete('/:id', requireAuth, requireRole('admin'), remove);

