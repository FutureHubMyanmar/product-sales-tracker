ALTER TABLE sale_items
  ADD COLUMN IF NOT EXISTS customer_warranty_months INTEGER;
