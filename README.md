# ApplyBoard

A full-stack collaborative Kanban board for job and internship applications.

## Stack
- Frontend: React + TypeScript + Vite + Tailwind + dnd-kit
- Backend: FastAPI + SQLAlchemy + Alembic + WebSockets
- Database: PostgreSQL

## Quick start

1. Copy env files:
   - `backend/.env.example` to `backend/.env`
   - `frontend/.env.example` to `frontend/.env`
2. Start services:
   ```bash
   docker-compose up --build
   ```
3. Run migrations:
   ```bash
   docker-compose exec backend alembic upgrade head
   ```
4. Seed demo data:
   ```bash
   docker-compose exec backend python seed.py
   ```
5. Open the frontend at `http://localhost:5173` and the API docs at `http://localhost:8000/docs`.

## Demo account
- Email: `demo@example.com`
- Password: `demo1234`
