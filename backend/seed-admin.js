const { hashPassword } = require('./auth');

const permissions = [
  'suppliers.read', 'suppliers.create', 'suppliers.update', 'suppliers.delete',
  'customers.read', 'customers.create', 'customers.update', 'customers.delete',
  'products.read', 'products.create', 'products.update', 'products.delete', 'products.sale',
  'categories.read', 'categories.create', 'categories.update', 'categories.delete',
  'users.read', 'users.create', 'users.update', 'users.delete', 'roles.manage',
];

async function seedAdmin(pool, { name, email, password }) {
  name = name?.trim();
  email = email?.trim().toLowerCase();
  if (!name || !email || !/^[^\s@]+@[^\s@]+$/.test(email)) {
    throw new Error('An administrator name and valid email are required');
  }
  const hash = await hashPassword(password);
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(19283746)');
    const existing = await client.query('SELECT 1 FROM app_users WHERE password_hash IS NOT NULL LIMIT 1');
    if (existing.rowCount) {
      await client.query('COMMIT');
      return false;
    }

    const role = await client.query(
      "INSERT INTO roles(name, permissions) VALUES('Admin', $1) ON CONFLICT(name) DO UPDATE SET permissions = EXCLUDED.permissions RETURNING id",
      [permissions],
    );
    const admin = await client.query('SELECT id FROM app_users WHERE lower(email) = $1 ORDER BY id LIMIT 2', [email]);
    if (admin.rowCount > 1) throw new Error('Multiple users match the administrator email');
    if (admin.rowCount) {
      await client.query(
        "UPDATE app_users SET name = $1, role = 'Admin', role_id = $2, password_hash = $3 WHERE id = $4",
        [name, role.rows[0].id, hash, admin.rows[0].id],
      );
    } else {
      await client.query(
        "INSERT INTO app_users(name, email, role, role_id, password_hash) VALUES($1, $2, 'Admin', $3, $4)",
        [name, email, role.rows[0].id, hash],
      );
    }
    await client.query('COMMIT');
    return true;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

module.exports = { seedAdmin };
