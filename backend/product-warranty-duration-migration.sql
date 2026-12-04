BEGIN;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_attribute
    WHERE attrelid = 'products'::regclass
      AND attname = 'warranty_months'
      AND NOT attisdropped
  ) THEN
    ALTER TABLE products ADD COLUMN warranty_months INTEGER
      CHECK (warranty_months BETWEEN 1 AND 1200);

    UPDATE products p
    SET warranty_months = s.warranty_months
    FROM suppliers s
    WHERE p.supplier_id = s.id;
  END IF;
END $$;

ALTER TABLE suppliers ALTER COLUMN warranty_months DROP NOT NULL;

COMMIT;
