import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { create, getAll, items } from '../controllers/purchaseController.js';

export const purchaseRouter = Router();

purchaseRouter.get('/', requireAuth, requireRole('admin'), getAll);
purchaseRouter.get('/:id/items', requireAuth, requireRole('admin'), items);
purchaseRouter.post('/', requireAuth, requireRole('admin'), create);

