# Исходный код — система учёта склада и закупок

Веб-приложение для управления товарами, складами, движениями запасов и заказами на закупку.

## Стек технологий

| Слой | Технологии |
|------|------------|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, Recharts, Zustand, i18next |
| Backend | Node.js, Express, Prisma ORM, JWT-аутентификация, Socket.IO |
| База данных | PostgreSQL 16 (Docker) |

## Структура проекта

```
diploma-code/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma      # Модель данных (сущности БД)
│   │   ├── seed.js            # Начальные данные
│   │   └── migrations/        # SQL-миграции
│   └── src/
│       ├── server.js          # Точка входа API-сервера
│       ├── routes/            # REST-маршруты
│       ├── middleware/        # JWT-авторизация
│       └── lib/               # Prisma, логгер, токены
├── frontend/
│   └── src/
│       ├── views/             # Страницы приложения
│       ├── ui/                # UI-компоненты
│       ├── state/             # Глобальное состояние (Zustand)
│       ├── router/            # Маршрутизация
│       └── lib/               # API-клиент, i18n
├── docker-compose.yml
└── start.bat
```

## Основные модули

### 1. Аутентификация
- `backend/src/routes/authRoutes.js`
- `frontend/src/views/auth/LoginPage.tsx`
- `frontend/src/state/authStore.ts`

### 2. Товары (каталог)
- `backend/src/routes/productsRoutes.js`
- `frontend/src/views/products/ProductsPage.tsx`

### 3. Склады
- `backend/src/routes/warehousesRoutes.js`
- `frontend/src/views/warehouse/WarehousesPage.tsx`

### 4. Движения запасов (IN / OUT / TRANSFER)
- `backend/src/routes/stockRoutes.js` (или warehousesRoutes)
- `frontend/src/views/stock/StockMovementsPage.tsx`

### 5. Закупки (Purchase Orders)
- `backend/src/routes/procurementRoutes.js`
- `frontend/src/views/procurement/ProcurementPage.tsx`
- `frontend/src/views/procurement/PurchaseOrderDetailsPage.tsx`

### 6. Дашборд и отчёты
- `backend/src/routes/dashboardRoutes.js`
- `backend/src/routes/reportsRoutes.js`
- `frontend/src/views/dashboard/DashboardHome.tsx`
- `frontend/src/views/reports/ReportsPage.tsx`

### 7. Модель данных
- `backend/prisma/schema.prisma` — User, Product, Warehouse, Stock, StockMovement, PurchaseOrder и др.

## Запуск

```bat
docker compose up -d
cd backend && npm install && npx prisma migrate deploy && npm run seed && npm run dev
cd frontend && npm install && npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:4000

Демо-пользователи: `admin`, `manager`, `staff` (пароли в `backend/prisma/seed.js`).

## Список файлов (95 шт.)

Полный перечень — в папках `backend/` и `frontend/`.
