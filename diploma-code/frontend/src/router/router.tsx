import { createBrowserRouter, Navigate } from 'react-router-dom'

import { AppLayout } from '../ui/layout/AppLayout'
import { RequireAuth } from './RequireAuth'
import { LoginPage } from '../views/auth/LoginPage'
import { RegisterPage } from '../views/auth/RegisterPage'
import { DashboardHome } from '../views/dashboard/DashboardHome'
import { ProductsPage } from '../views/products/ProductsPage'
import { WarehousesPage } from '../views/warehouse/WarehousesPage'
import { StockMovementsPage } from '../views/stock/StockMovementsPage'
import { ProcurementPage } from '../views/procurement/ProcurementPage'
import { ReportsPage } from '../views/reports/ReportsPage'

import { PurchaseOrderDetailsPage } from '../views/procurement/PurchaseOrderDetailsPage'

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/app" replace /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  {
    path: '/app',
    element: (
      <RequireAuth>
        <AppLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <DashboardHome /> },
      { path: 'products', element: <ProductsPage /> },
      { path: 'warehouses', element: <WarehousesPage /> },
      { path: 'stock', element: <StockMovementsPage /> },
      { path: 'procurement', element: <ProcurementPage /> },
      { path: 'procurement/:id', element: <PurchaseOrderDetailsPage /> },
      { path: 'reports', element: <ReportsPage /> },
    ],
  },
])

