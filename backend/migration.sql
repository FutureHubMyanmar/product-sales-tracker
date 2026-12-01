CREATE TABLE IF NOT EXISTS categories (id SERIAL PRIMARY KEY, name TEXT NOT NULL UNIQUE);
CREATE TABLE IF NOT EXISTS customers (id SERIAL PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL DEFAULT '', address TEXT NOT NULL DEFAULT '');
CREATE TABLE IF NOT EXISTS app_users (id SERIAL PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, role TEXT NOT NULL DEFAULT 'Staff' CHECK (role IN ('Admin','Staff')));
ALTER TABLE products ADD COLUMN IF NOT EXISTS category_id INTEGER REFERENCES categories(id) ON DELETE RESTRICT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS customer_id INTEGER REFERENCES customers(id) ON DELETE RESTRICT;
INSERT INTO categories (name) SELECT DISTINCT trim(category) FROM products WHERE category IS NOT NULL AND trim(category) <> '' ON CONFLICT (name) DO NOTHING;
INSERT INTO categories (name) VALUES ('CCTV') ON CONFLICT (name) DO NOTHING;
UPDATE products p SET category_id = c.id FROM categories c WHERE p.category_id IS NULL AND p.category = c.name;
