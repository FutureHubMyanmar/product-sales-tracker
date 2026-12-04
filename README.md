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

Product codes accept barcode scanner input (scanners that act as keyboards). User accounts authenticate with a password and assigned role permissions.

For the live scanner indicator, connect the scanner to the Windows computer running the backend. In Device Manager, open the scanner's **Properties → Details → Device instance path**. Set `BARCODE_SCANNER_INSTANCE_ID` in `backend/.env` to that exact value and restart the backend. The indicator updates every five seconds and reports the configured device's Windows connection status. A wireless USB receiver can remain connected while its handheld scanner is off.

After `migration.sql`, run `backend/roles-migration.sql` in the configured PostgreSQL database to create roles and connect existing users. Role permissions restrict API access.


## Sign-in setup

Run `backend/auth-migration.sql` after the other migrations. In an interactive terminal, run `cd backend` then `node setup-admin.js` and enter the first administrator name, email, and password (at least 12 characters). Password input is hidden. This only bootstraps when no user has a password. Existing user records remain; administrators can assign passwords in User Management. Sign in at `/login`.

To reset an administrator password locally, run `node setup-admin.js --reset` in the backend directory and enter the existing administrator email and a new password. Other users can have their password reset by an administrator through User Management; there is no email reset or invitation flow.

To create the first administrator automatically at backend startup, connect PostgreSQL, apply the roles and auth migrations, and add these settings to `backend/.env`:

```dotenv
SEED_ADMIN=true
ADMIN_NAME=Local Administrator
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=
```

Set `ADMIN_PASSWORD` to your own password of 12 to 256 characters before running `npm start` in `backend`. Sign in with the configured email and password. Seeding skips databases where any account already has a password. After the first successful startup, remove the four settings from `.env`.

For a frontend origin other than localhost ports 3000 or 3001, set `FRONTEND_ORIGINS` in backend `.env` to a comma-separated list of trusted exact origins. The frontend and API must use the same host name (for example, localhost for both). Production requires HTTPS and `NODE_ENV=production` for secure cookies. The built-in login rate limit is per process and is not a substitute for a shared rate limiter when deploying multiple instances.

For product purchase and sale prices, run `backend/product-prices-migration.sql` on the PostgreSQL database when upgrading an existing installation.

For product warranty dates and duration, run `backend/product-warranty-migration.sql` on the PostgreSQL database when upgrading an existing installation.

For warranty warnings in Sales, run `backend/sale-warranty-migration.sql` after `backend/sales-migration.sql`. Set the supplier warranty expiry on the product. On New Sale, the customer warranty expiry date cannot be later than the recorded supplier warranty expiry.

Before starting the updated backend, run `backend/supplier-warranty-history-migration.sql` after `backend/product-warranty-migration.sql` and `backend/sale-warranty-migration.sql`. New sales save the supplier expiry at checkout. The migration copies the currently recorded supplier expiry into existing sale items and marks those values as migrated. Historical customer warranty dates are preserved.

For an existing database, run `backend/product-warranty-duration-migration.sql` after `backend/product-supplier-migration.sql`. The migration initializes each linked product's optional warranty duration from its supplier's previous value. Enter or edit this duration in the Product popup.
