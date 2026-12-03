CREATE TABLE IF NOT EXISTS suppliers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  phone VARCHAR(100) NOT NULL,
  address TEXT NOT NULL,
  warranty_months INTEGER NOT NULL CHECK (warranty_months BETWEEN 1 AND 1200)
);
UPDATE roles SET permissions = ARRAY(SELECT DISTINCT permission FROM unnest(permissions || ARRAY['suppliers.read','suppliers.create','suppliers.update','suppliers.delete']::text[]) AS permission) WHERE name = 'Admin';
