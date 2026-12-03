ALTER TABLE products ADD COLUMN IF NOT EXISTS supplier_id INTEGER REFERENCES suppliers(id) ON DELETE RESTRICT;
CREATE INDEX IF NOT EXISTS products_supplier_id_idx ON products(supplier_id);
