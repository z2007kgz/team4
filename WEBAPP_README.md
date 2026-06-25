# Warehouse & Procurement Web App

Full-stack web system for warehouse stock control and procurement management.

## Tech

- Frontend: React (Vite) + React Router + Tailwind CSS + Zustand + Axios (interceptors)
- Backend: Node.js + Express + Prisma ORM + Swagger (OpenAPI) + Socket.IO (realtime)
- Database: PostgreSQL (Docker)
- Security: bcrypt password hashing, JWT access + refresh tokens (refresh stored as httpOnly cookie), RBAC (Admin/Manager/Staff)

## Project structure

- `frontend/`
  - `src/views/` — pages (Login, Dashboard, Products, Warehouses, Stock, Procurement, Reports)
  - `src/ui/` — SaaS-style components (glassmorphism, animations, tables, modals)
  - `src/state/` — Zustand stores
- `backend/`
  - `prisma/schema.prisma` — DB schema
  - `prisma/seed.js` — seed data
  - `src/routes/` — API endpoints
  - `src/middleware/` — JWT + RBAC
- `database/`
  - `schema.sql` — SQL schema (reference)

## Run locally (quick start)

1) Start PostgreSQL:

```bash
docker compose up -d
```

2) Backend:

```bash
cd backend
npm install
copy .env.example .env
npx prisma migrate dev --name init
npm run seed
npm run dev
```

3) Frontend:

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

Open the web app from the Vite URL (usually `http://localhost:5173`).

## Seed users

- `admin / admin123` (Admin)
- `manager / manager123` (Manager)
- `staff / staff123` (Staff)

## API docs (Swagger)

- Open `http://localhost:4000/api/docs`

