-- Run once on a new, empty PostgreSQL database.
-- Contains schema and initial role names only.
BEGIN;

CREATE TYPE product_status AS ENUM ('AVAILABLE', 'SOLD');

CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE product_models (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL UNIQUE,
  category_id INTEGER REFERENCES categories(id) ON DELETE RESTRICT
);
CREATE INDEX product_models_category_id_idx ON product_models(category_id);

CREATE TABLE customers (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT ''
);

CREATE TABLE suppliers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  phone VARCHAR(100) NOT NULL,
  address TEXT NOT NULL,
  warranty_months INTEGER CHECK (warranty_months BETWEEN 1 AND 1200)
);

CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  category VARCHAR(100) NOT NULL DEFAULT 'CCTV',
  product_code VARCHAR(50) NOT NULL UNIQUE,
  product_name VARCHAR(150),
  purchase_price NUMERIC(12,2) CHECK (purchase_price >= 0),
  sale_price NUMERIC(12,2) CHECK (sale_price >= 0),
  warranty_from DATE,
  warranty_to DATE,
  real_warranty_days INTEGER,
  warranty_months INTEGER CHECK (warranty_months BETWEEN 1 AND 1200),
  status product_status DEFAULT 'AVAILABLE',
  customer_name VARCHAR(150),
  remark TEXT,
  sold_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  category_id INTEGER REFERENCES categories(id) ON DELETE RESTRICT,
  customer_id INTEGER REFERENCES customers(id) ON DELETE RESTRICT,
  model_id INTEGER REFERENCES product_models(id) ON DELETE RESTRICT,
  supplier_id INTEGER REFERENCES suppliers(id) ON DELETE RESTRICT
);
CREATE INDEX products_model_id_idx ON products(model_id);
CREATE INDEX products_supplier_id_idx ON products(supplier_id);

CREATE TABLE roles (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  permissions TEXT[] NOT NULL DEFAULT '{}'
);
INSERT INTO roles(name) VALUES ('Admin'), ('Staff');

CREATE TABLE app_users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'Staff',
  role_id INTEGER REFERENCES roles(id) ON DELETE RESTRICT,
  password_hash TEXT
);

CREATE TABLE auth_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE sales (
  id BIGSERIAL PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL DEFAULT '',
  customer_address TEXT NOT NULL DEFAULT '',
  sold_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  total NUMERIC(16,2) NOT NULL CHECK (total >= 0)
);

CREATE TABLE sale_items (
  id BIGSERIAL PRIMARY KEY,
  sale_id BIGINT NOT NULL REFERENCES sales(id) ON DELETE RESTRICT,
  product_id INTEGER NOT NULL UNIQUE REFERENCES products(id) ON DELETE RESTRICT,
  product_code TEXT NOT NULL,
  product_name TEXT NOT NULL DEFAULT '',
  unit_price NUMERIC(12,2) NOT NULL CHECK (unit_price >= 0),
  customer_warranty_until DATE,
  supplier_warranty_until DATE,
  supplier_warranty_source TEXT NOT NULL CHECK (supplier_warranty_source IN ('checkout', 'migration')),
  customer_warranty_months INTEGER
);
CREATE INDEX sale_items_sale_id_idx ON sale_items(sale_id);

COMMIT;
