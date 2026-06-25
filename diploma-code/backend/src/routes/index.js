import { Router } from 'express';
import { authRouter } from './authRoutes.js';
import { productRouter } from './productRoutes.js';
import { categoryRouter } from './categoryRoutes.js';
import { supplierRouter } from './supplierRoutes.js';
import { purchaseRouter } from './purchaseRoutes.js';
import { stockRouter } from './stockRoutes.js';
import { dashboardRouter } from './dashboardRoutes.js';

export const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/dashboard', dashboardRouter);
apiRouter.use('/products', productRouter);
apiRouter.use('/categories', categoryRouter);
apiRouter.use('/suppliers', supplierRouter);
apiRouter.use('/purchase-orders', purchaseRouter);
apiRouter.use('/stock', stockRouter);

