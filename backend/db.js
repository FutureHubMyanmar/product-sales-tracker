require('dotenv').config();
const {Pool} = require('pg');

module.exports = new Pool(process.env.DATABASE_URL
  ? {connectionString: process.env.DATABASE_URL}
  : {
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'product_inventory',
    password: process.env.DB_PASSWORD || '',
    port: process.env.DB_PORT || 5432,
  });
