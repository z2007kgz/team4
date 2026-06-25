import { Router } from 'express'

import { authRouter } from './authRoutes.js'
import { productsRouter } from './productsRoutes.js'
import { warehousesRouter } from './warehousesRoutes.js'
import { stockRouter } from './stockRoutes.js'
import { procurementRouter } from './procurementRoutes.js'
import { dashboardRouter } from './dashboardRoutes.js'
import { reportsRouter } from './reportsRoutes.js'
import { categoriesRouter } from './categoriesRoutes.js'

export const apiRouter = Router()

apiRouter.use('/auth', authRouter)
apiRouter.use('/categories', categoriesRouter)
apiRouter.use('/products', productsRouter)
apiRouter.use('/warehouses', warehousesRouter)
apiRouter.use('/stock', stockRouter)
apiRouter.use('/procurement', procurementRouter)
apiRouter.use('/dashboard', dashboardRouter)
apiRouter.use('/reports', reportsRouter)

