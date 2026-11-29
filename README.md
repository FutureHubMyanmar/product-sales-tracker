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
