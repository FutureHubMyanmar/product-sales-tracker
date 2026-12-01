CREATE TABLE IF NOT EXISTS roles (id SERIAL PRIMARY KEY, name TEXT NOT NULL UNIQUE, permissions TEXT[] NOT NULL DEFAULT '{}');
INSERT INTO roles (name) VALUES ('Admin'), ('Staff') ON CONFLICT (name) DO NOTHING;
ALTER TABLE app_users DROP CONSTRAINT IF EXISTS app_users_role_check;
ALTER TABLE app_users ADD COLUMN IF NOT EXISTS role_id INTEGER REFERENCES roles(id) ON DELETE RESTRICT;
UPDATE app_users u SET role_id=r.id FROM roles r WHERE u.role_id IS NULL AND u.role=r.name;
