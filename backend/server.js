const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'product_inventory',
  password: process.env.DB_PASSWORD || '',
  port: process.env.DB_PORT || 5432,
});

// 1. Get all distinct categories (for dynamic filter & autocomplete)
app.get('/api/categories', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT DISTINCT category FROM products ORDER BY category ASC'
    );
    res.json(rows.map((r) => r.category));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Get all Products (with Search, Category Filter & Status Filter)
app.get('/api/products', async (req, res) => {
  try {
    const { search, status, category } = req.query;
    let query = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    let paramIndex = 1;
    if (search) {
      query += ` AND (product_code ILIKE $${paramIndex++} OR product_name ILIKE $${paramIndex++} OR customer_name ILIKE $${paramIndex++} OR remark ILIKE $${paramIndex++})`;
      const keyword = `%${search}%`;
      params.push(keyword, keyword, keyword, keyword);
    }

    if (category && category !== 'ALL') {
      query += ` AND category = $${paramIndex++}`;
      params.push(category);
    }

    if (status && status !== 'ALL') {
      query += ` AND status = $${paramIndex++}`;
      params.push(status);
    }

    query += ' ORDER BY id DESC';
    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Add New Product (CCTV, Router, NVR, Switch, Cable, or any custom category)
app.post('/api/products', async (req, res) => {
  try {
    const { category, product_code, product_name, remark } = req.body;
    if (!product_code || !product_code.trim()) {
      return res.status(400).json({ error: 'Product Code No ထည့်သွင်းပေးပါ' });
    }

    const cleanCategory = category && category.trim() ? category.trim() : 'CCTV';

    const result = await pool.query(
      'INSERT INTO products (category, product_code, product_name, remark) VALUES ($1, $2, $3, $4) RETURNING id',
      [
        cleanCategory,
        product_code.trim().toUpperCase(),
        product_name ? product_name.trim() : null,
        remark ? remark.trim() : null,
      ]
    );

    const [newRow] = await pool.query('SELECT * FROM products WHERE id = $1', [result.rows[0].id]);
    res.status(201).json(newRow[0]);
  } catch (err) {
    if (err.code === '23505') { // PostgreSQL unique violation error code
      return res.status(400).json({ error: 'ဤ Product Code No ရှိပြီးသား ဖြစ်နေပါသည်' });
    }
    res.status(500).json({ error: err.message });
  }
});

// 4. Update Product (Category, Name, Sold / Not Sold, Customer Name, Remark)
app.put('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { category, product_name, status, customer_name, remark } = req.body;

    const isSold = status === 'SOLD';
    const finalCustomer = isSold ? (customer_name || '') : null;
    const soldDate = isSold ? new Date() : null;

    await pool.query(
      `UPDATE products 
       SET category = $1, product_name = $2, status = $3, customer_name = $4, remark = $5, sold_date = $6 
       WHERE id = $7`,
      [
        category || 'CCTV',
        product_name || null,
        status,
        finalCustomer,
        remark || null,
        soldDate,
        id,
      ]
    );

    const { rows: updatedRow } = await pool.query('SELECT * FROM products WHERE id = $1', [id]);
    res.json(updatedRow[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. Delete Product
app.delete('/api/products/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM products WHERE id = $1', [req.params.id]);
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));