CREATE TABLE IF NOT EXISTS sales (
 id BIGSERIAL PRIMARY KEY,
 customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
 customer_name TEXT NOT NULL,
 customer_phone TEXT NOT NULL DEFAULT '',
 customer_address TEXT NOT NULL DEFAULT '',
 sold_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 total NUMERIC(16,2) NOT NULL CHECK (total >= 0)
);
CREATE TABLE IF NOT EXISTS sale_items (
 id BIGSERIAL PRIMARY KEY,
 sale_id BIGINT NOT NULL REFERENCES sales(id) ON DELETE RESTRICT,
 product_id INTEGER NOT NULL UNIQUE REFERENCES products(id) ON DELETE RESTRICT,
 product_code TEXT NOT NULL,
 product_name TEXT NOT NULL DEFAULT '',
 unit_price NUMERIC(12,2) NOT NULL CHECK (unit_price >= 0)
);
CREATE INDEX IF NOT EXISTS sale_items_sale_id_idx ON sale_items(sale_id);
