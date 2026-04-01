# Financial Records Backend

## Overview
Node.js + Express backend implementing:
- user / role management (viewer, analyst, admin)
- financial record CRUD (amount, type, category, date, notes)
- dashboard summary API (totals, net balance, category totals, trends)
- RBAC middleware and JWT authentication
- input validation + error handling
- SQLite persistence via `better-sqlite3`

## Setup
1. `npm install`
2. `npm run start`

Default admin: `admin` / `admin123`

## API
### Auth
- POST `/auth/login`
  - body: `{ "username": "admin", "password": "admin123" }`
  - returns `token`

Auth header: `Authorization: Bearer <token>`

### Users (admin-only)
- GET `/users`
- POST `/users` (body: username, password, role, status)
- PUT `/users/:id` (role/status/password)

### Records
- GET `/records` (viewer+, optional filters: type, category, from, to)
- POST `/records` (admin)
- PUT `/records/:id` (admin)
- DELETE `/records/:id` (admin)

### Dashboard
- GET `/dashboard/summary` (analyst+, optional query from,to)

## Access Rules
- viewer: read records
- analyst: read records + dashboard summary
- admin: full access

## Data store
SQLite file: `data.sqlite` stored in repo root.

## Notes
- JWT secret: `JWT_SECRET` env var, default `supersecretkey`
- 8h token expiration
