# ExpressJS + TypeScript CRUD (Prisma + SQLite)

A senior-grade skeleton that exposes CRUD for an `Article` resource with filters, validation, logging, and proper error handling. Uses Prisma with SQLite for easy persistence.

## Features
- TypeScript, strict mode
- Express with Helmet, CORS, Morgan
- Centralized error handling + 404
- Zod validation (body & query)
- Pagination + basic filters (q, status, tag, published)
- Prisma ORM with SQLite (easy local dev)
- Scripts for dev/build/migrate

## Endpoints
```
POST   /api/v1/articles
GET    /api/v1/articles?page=&pageSize=&q=&status=&tag=&published=
GET    /api/v1/articles/:id
PATCH  /api/v1/articles/:id
DELETE /api/v1/articles/:id
```

## Prerequisites
- Node.js (>= 20.11.30) (22.0.0 recommended)

## Quick start

### 1) Install deps
```bash
npm i
```

### 2) Configure env
```bash
cp .env.example .env
# adjust PORT if needed
# adjust JWT_SECRET if needed
```

### 3) Prisma setup (SQLite file at ./dev.db)
```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

### 4) Run in dev (hot-reload)
```bash
npm run dev
# Server listening on http://localhost:{PORT}
```

## 5) API docs
```
base_url/docs
local: http://localhost:{PORT}/docs
```

## 6) Notes
- Add request-id logging and structured logs easily (e.g., pino)
- Health endpoint in place; add readiness/liveness if containerized

## License
MIT
