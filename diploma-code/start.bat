@echo off
echo Starting Docker Database...
docker compose up -d

echo Starting Backend...
cd backend
if not exist .env (
    copy .env.example .env
)
call npm install
start cmd /k "npx prisma migrate dev --name init && npm run seed && npm run dev"

cd ..\frontend
echo Starting Frontend...
if not exist .env (
    copy .env.example .env
)
call npm install
start cmd /k "npm run dev"
