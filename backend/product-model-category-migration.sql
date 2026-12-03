ALTER TABLE product_models ADD COLUMN IF NOT EXISTS category_id INTEGER REFERENCES categories(id) ON DELETE RESTRICT;
UPDATE product_models m SET category_id = x.category_id FROM (SELECT model_id, MIN(category_id) AS category_id FROM products WHERE model_id IS NOT NULL GROUP BY model_id HAVING COUNT(DISTINCT category_id) = 1 AND COUNT(*) = COUNT(category_id)) x WHERE m.id=x.model_id AND m.category_id IS NULL;
CREATE INDEX IF NOT EXISTS product_models_category_id_idx ON product_models(category_id);
