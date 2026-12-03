ALTER TABLE products ADD COLUMN IF NOT EXISTS purchase_price NUMERIC(12,2) CHECK (purchase_price >= 0);
ALTER TABLE products ADD COLUMN IF NOT EXISTS sale_price NUMERIC(12,2) CHECK (sale_price >= 0);
