CREATE DATABASE product_inventory;

-- Connect to the new database (this would typically be done by the client application)
-- \c product_inventory;

CREATE TYPE product_status AS ENUM ('AVAILABLE', 'SOLD');

CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    category VARCHAR(100) NOT NULL DEFAULT 'CCTV',
    product_code VARCHAR(50) NOT NULL UNIQUE,
    product_name VARCHAR(150) DEFAULT NULL,
    purchase_price NUMERIC(12,2) CHECK (purchase_price >= 0),
    sale_price NUMERIC(12,2) CHECK (sale_price >= 0),
    warranty_from DATE,
    warranty_to DATE,
    real_warranty_days INTEGER,
    status product_status DEFAULT 'AVAILABLE',
    customer_name VARCHAR(150) DEFAULT NULL,
    remark TEXT DEFAULT NULL,
    sold_date TIMESTAMP DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- To replicate MySQL's ON UPDATE CURRENT_TIMESTAMP, you would typically use a trigger in PostgreSQL.
-- Here's an example trigger, which you would apply after creating the table:
/*
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_products_updated_at
BEFORE UPDATE ON products
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();
*/