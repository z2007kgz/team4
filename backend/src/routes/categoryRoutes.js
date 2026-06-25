import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { create, getAll } from '../controllers/categoryController.js';

export const categoryRouter = Router();

categoryRouter.get('/', requireAuth, getAll);
categoryRouter.post('/', requireAuth, requireRole('admin'), create);

