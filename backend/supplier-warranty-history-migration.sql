BEGIN;

ALTER TABLE sale_items
  ADD COLUMN IF NOT EXISTS supplier_warranty_until DATE,
  ADD COLUMN IF NOT EXISTS supplier_warranty_source TEXT
    CHECK (supplier_warranty_source IN ('checkout', 'migration'));

UPDATE sale_items i
SET supplier_warranty_until = p.warranty_to,
    supplier_warranty_source = 'migration'
FROM products p
WHERE p.id = i.product_id
  AND i.supplier_warranty_source IS NULL;

ALTER TABLE sale_items
  ALTER COLUMN supplier_warranty_source SET NOT NULL;

COMMIT;
