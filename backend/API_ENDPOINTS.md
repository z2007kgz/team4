## Base

- **Health**: `GET /health`
- **Swagger UI**: `GET /api/docs`

## Auth

- **Register**: `POST /api/auth/register`
- **Login**: `POST /api/auth/login`
- **Refresh**: `POST /api/auth/refresh` (uses httpOnly cookie `wpms_refresh`)
- **Logout**: `POST /api/auth/logout`

## Products

- **List**: `GET /api/products?q=&active=true|false`
- **Get**: `GET /api/products/:id`
- **Create**: `POST /api/products` (Admin/Manager)
- **Update**: `PUT /api/products/:id` (Admin/Manager)
- **Delete**: `DELETE /api/products/:id` (Admin)

## Warehouses

- **List**: `GET /api/warehouses`
- **Create**: `POST /api/warehouses` (Admin/Manager)

## Stock

- **Movements**: `GET /api/stock/movements`
- **IN**: `POST /api/stock/in`
- **OUT**: `POST /api/stock/out`
- **TRANSFER**: `POST /api/stock/transfer`

## Procurement

- **List POs**: `GET /api/procurement/purchase-orders`
- **Create PO**: `POST /api/procurement/purchase-orders` (Admin/Manager)

## Dashboard / Reports

- **Dashboard summary**: `GET /api/dashboard/summary`
- **Reports overview**: `GET /api/reports/overview`

## Realtime (Socket.IO)

Server emits events:

- `product:created | product:updated | product:deleted`
- `warehouse:created`
- `stock:movement`
- `po:created`

