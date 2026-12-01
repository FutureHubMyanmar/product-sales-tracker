# Multi-Product Inventory & Sales Management App (v2)

## What Changed in v2
- Generalized from CCTV-only to **any product category** (`CCTV`, `NVR / DVR`, `Router / Switch`, `Hard Disk`, `Access Control`, or any custom category you type).
- Added `category` and `product_name` columns to the `products` table.
- Added Category filter dropdown and dynamic category suggestions (`GET /api/categories`).

## Setup & Run Instructions

### 1. Database Setup (MySQL)
Run `backend/database.sql` in your MySQL server.

### 2. Backend Setup (Node.js + Express)
1. Rename `backend/.env.example` to `backend/.env` and update `DB_PASSWORD`.
2. Run:
```bash
cd backend
npm install
npm start
```

### 3. Frontend Setup (Next.js)
1. Rename `frontend/.env.local.example` to `frontend/.env.local`.
2. Run:
```bash
cd frontend
npm install
npm run dev
```

## PostgreSQL setup

The backend uses PostgreSQL. Configure `backend/.env`, create the configured database, and run `backend/database.postgres.sql` on a fresh database (connect to that database after the CREATE DATABASE statement), then run `backend/migration.sql` in the same database. For an existing installation, run only `backend/migration.sql`; it preserves existing products and creates categories from their current values. Start the backend with `npm start` and the frontend with `npm run dev`.

Product codes accept barcode scanner input (scanners that act as keyboards). User management stores user records and roles only; login, authentication and access control are not implemented. Do not expose this application to untrusted networks until authentication and authorization are implemented.

After `migration.sql`, run `backend/roles-migration.sql` in the configured PostgreSQL database to create roles and connect existing users. Roles and permissions are stored as configuration only; they do not restrict API access until authentication and authorization are implemented.
