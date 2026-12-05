const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const {hashPassword,verifyPassword}=require('./auth');
const { seedAdmin } = require('./seed-admin');
const { scannerStatus } = require('./scanner-status');
const pool = require('./db');
const app = express();
const allowedOrigins=(process.env.FRONTEND_ORIGINS||'http://localhost:3000,http://localhost:3001').split(',').map(x=>x.trim());
app.use(cors({origin(origin,cb){cb(null,!origin||allowedOrigins.includes(origin));},credentials:true}));
app.use(express.json());
const asyncRoute = fn => (req,res,next) => Promise.resolve(fn(req,res,next)).catch(next);
const clean = value => typeof value === 'string' ? value.trim() : '';
const id = value => Number.isInteger(Number(value)) && Number(value) > 0 ? Number(value) : null;
const required = (value, label) => { const v = clean(value); if (!v) { const e = new Error(`${label} is required`); e.status = 400; throw e; } return v; };
const productPrice = (value, label) => { if (value == null || value === '') return null; const text = String(value).trim(); if (!/^(?:0|[1-9]\d{0,9})(?:\.\d{1,2})?$/.test(text)) { const e = new Error(`${label} must be a non-negative amount with up to two decimal places`); e.status = 400; throw e; } return text; };
const validDate = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
 && !Number.isNaN(Date.parse(value + 'T00:00:00Z'))
 && new Date(value + 'T00:00:00Z').toISOString().slice(0, 10) === value
 && !value.startsWith('0000-');
const warrantyValues = body => {
 const from=body.warranty_from || null, to=body.warranty_to || null;
 if (!from && !to) return [null,null,null];
 if ((from && !validDate(from)) || (to && !validDate(to)) || (from && to && to < from)) {const e=new Error('Enter valid warranty dates with Expired Date on or after Start Sale Date');e.status=400;throw e;}
 return [from,to,from && to ? Math.round((Date.parse(to+'T00:00:00Z')-Date.parse(from+'T00:00:00Z'))/86400000) : null];
};
const missing = (res, result) => result.rowCount ? res.json(result.rows[0]) : res.status(404).json({error:'Record not found'});
const cookieOptions={httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',path:'/',maxAge:8*60*60*1000};
const tokenHash=token=>crypto.createHash('sha256').update(token).digest('hex');
function getToken(req){const match=(req.headers.cookie||'').match(/(?:^|;\s*)session=([a-f0-9]{64})(?:;|$)/);return match?.[1];}
const attempts=new Map();
app.use('/api', (req,res,next)=>{if(req.method!=='GET' && req.headers.origin && !allowedOrigins.includes(req.headers.origin))return res.status(403).json({error:'Origin not allowed'});next();});
app.post('/api/auth/login',asyncRoute(async(req,res)=>{
 const key=req.ip, now=Date.now(), entry=attempts.get(key);if(entry&&entry.until>now&&entry.count>=10)return res.status(429).json({error:'Too many attempts. Try again later.'});
 const email=clean(req.body.email).toLowerCase(), result=await pool.query('SELECT id,name,email,password_hash FROM app_users WHERE lower(email)=$1',[email]);const user=result.rows[0];
 if(!user||!await verifyPassword(req.body.password,user.password_hash)){const prev=entry&&entry.until>now?entry:{count:0,until:now+15*60*1000};prev.count++;attempts.set(key,prev);return res.status(401).json({error:'Invalid email or password'});}
 attempts.delete(key);const token=crypto.randomBytes(32).toString('hex');await pool.query("INSERT INTO auth_sessions(token_hash,user_id,expires_at) VALUES($1,$2,NOW()+INTERVAL '8 hours')",[tokenHash(token),user.id]);res.cookie('session',token,cookieOptions);res.json({id:user.id,name:user.name,email:user.email});
}));
app.use('/api',asyncRoute(async(req,res,next)=>{const token=getToken(req);if(!token)return res.status(401).json({error:'Sign in required'});const result=await pool.query('SELECT u.id,u.name,u.email,r.name AS role,r.permissions FROM auth_sessions s JOIN app_users u ON u.id=s.user_id JOIN roles r ON r.id=u.role_id WHERE s.token_hash=$1 AND s.expires_at>NOW()',[tokenHash(token)]);if(!result.rowCount)return res.status(401).json({error:'Session expired'});req.user=result.rows[0];req.sessionToken=token;next();}));
app.get('/api/auth/me',(req,res)=>res.json(req.user));
app.get('/api/scanner/status', asyncRoute(async (req, res) => {
  res.set('Cache-Control', 'no-store').json({ status: await scannerStatus() });
}));
app.post('/api/auth/logout',asyncRoute(async(req,res)=>{await pool.query('DELETE FROM auth_sessions WHERE token_hash=$1',[tokenHash(req.sessionToken)]);res.clearCookie('session',{httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',path:'/'});res.json({ok:true});}));
app.use('/api',(req,res,next)=>{const segments=req.path.split('/').filter(Boolean), resource=segments[0];if(resource==='auth')return next();let permission;if(resource==='roles')permission='roles.manage';else if(['users','products','customers','categories','suppliers'].includes(resource)){let action={GET:'read',POST:'create',PUT:'update',DELETE:'delete'}[req.method];if(resource==='products'&&segments[2]==='sale')action='sale';permission=`${resource}.${action}`;}if(resource==='sales') permission=req.method==='GET'?'products.read':req.method==='POST'?'products.sale':undefined;if(resource==='supplier-options' && req.method==='GET') permission='products.read';if(resource==='product-models') permission=(req.method==='GET' && req.user.permissions.includes('products.read'))?'products.read':`categories.${{GET:'read',POST:'create',PUT:'update',DELETE:'delete'}[req.method]}`;if(!permission||!req.user.permissions.includes(permission))return res.status(403).json({error:'Permission denied'});next();});
app.get('/api/categories', asyncRoute(async (req,res) => res.json((await pool.query('SELECT c.*, (EXISTS (SELECT 1 FROM products p WHERE p.category_id=c.id) OR EXISTS (SELECT 1 FROM product_models m WHERE m.category_id=c.id)) AS delete_blocked FROM categories c ORDER BY c.name')).rows)));
app.post('/api/categories', asyncRoute(async (req,res) => { const r=await pool.query('INSERT INTO categories(name) VALUES($1) RETURNING *',[required(req.body.name,'Category name')]); res.status(201).json(r.rows[0]); }));
app.put('/api/categories/:id', asyncRoute(async (req,res) => { const c=await pool.connect(); try { await c.query('BEGIN'); const r=await c.query('UPDATE categories SET name=$1 WHERE id=$2 RETURNING *',[required(req.body.name,'Category name'),id(req.params.id)]); if(r.rowCount) await c.query('UPDATE products SET category=$1 WHERE category_id=$2',[r.rows[0].name,r.rows[0].id]); await c.query('COMMIT'); missing(res,r); } catch(e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); } }));
app.delete('/api/categories/:id', asyncRoute(async(req,res)=> missing(res,await pool.query('DELETE FROM categories WHERE id=$1 RETURNING id',[id(req.params.id)]))));
app.get('/api/product-models',asyncRoute(async(req,res)=>res.json((await pool.query('SELECT m.*, c.name AS category_name, EXISTS (SELECT 1 FROM products p WHERE p.model_id=m.id) AS delete_blocked FROM product_models m LEFT JOIN categories c ON c.id=m.category_id ORDER BY m.name')).rows)));
app.post('/api/product-models',asyncRoute(async(req,res)=>{const r=await pool.query('INSERT INTO product_models(name,category_id) SELECT $1,id FROM categories WHERE id=$2 RETURNING *',[required(req.body.name,'Model name'),id(req.body.category_id)]);if(!r.rowCount)return res.status(400).json({error:'Choose a valid category'});res.status(201).json(r.rows[0]);}));
app.put('/api/product-models/:id',asyncRoute(async(req,res)=>{const categoryId=id(req.body.category_id);if(!categoryId)return res.status(400).json({error:'Choose a valid category'});const r=await pool.query('UPDATE product_models SET name=$1,category_id=$2 WHERE id=$3 AND EXISTS (SELECT 1 FROM categories WHERE id=$2) AND NOT EXISTS (SELECT 1 FROM products WHERE model_id=$3 AND category_id IS DISTINCT FROM $2) RETURNING *',[required(req.body.name,'Model name'),categoryId,id(req.params.id)]);if(!r.rowCount)return res.status(400).json({error:'Model or category not found, or the model is used by products in another category'});res.json(r.rows[0]);}));
app.delete('/api/product-models/:id',asyncRoute(async(req,res)=>missing(res,await pool.query('DELETE FROM product_models WHERE id=$1 RETURNING id',[id(req.params.id)]))));
const warrantyMonths = value => {
  const text = String(value ?? '').trim();
  if (!text) return null;
  const months = Number(text);
  if (!/^\d+$/.test(text) || !Number.isSafeInteger(months) || months < 1 || months > 1200) {
    const error = new Error('Warranty duration must be a whole number between 1 and 1200 months');
    error.status = 400;
    throw error;
  }
  return months;
};
const supplierValues = body => [required(body.name, 'Supplier name'), required(body.phone, 'Phone number'), required(body.address, 'Address'), warrantyMonths(body.warranty_months)];
async function checkPhoneAvailable(client, resource, phone, recordId) {
 if(!phone) return;
 const table=resource==='supplier' ? 'suppliers' : 'customers';
 const phoneDigits=phone.replace(/[^0-9]/g,'');
 if(!phoneDigits) {
  const error=new Error('Enter a phone number with digits.');
  error.status=400;
  throw error;
 }
 await client.query("SELECT pg_advisory_xact_lock(hashtext($1), hashtext($2))",[`${table}.phone`,phoneDigits]);
 const duplicate=await client.query(`
  SELECT 1 FROM ${table}
  WHERE regexp_replace(phone, '[^0-9]', '', 'g')=$1
    AND id IS DISTINCT FROM $2::integer
    AND NOT EXISTS (
     SELECT 1 FROM ${table} existing
     WHERE existing.id=$2 AND regexp_replace(existing.phone, '[^0-9]', '', 'g')=$1
    )
  LIMIT 1
 `,[phoneDigits,recordId]);
 if(duplicate.rowCount) {
  const error=new Error(`This phone number is already used by another ${resource}.`);
  error.status=409;
  throw error;
 }
}
async function saveSupplier(body, supplierId = null) {
 const values=supplierValues(body);
 const client=await pool.connect();
 try {
  await client.query('BEGIN');
  await checkPhoneAvailable(client,'supplier',values[1],supplierId);
  const result=supplierId===null
   ? await client.query('INSERT INTO suppliers(name,phone,address,warranty_months) VALUES($1,$2,$3,$4) RETURNING *',values)
   : await client.query('UPDATE suppliers SET name=$1,phone=$2,address=$3,warranty_months=COALESCE($4,warranty_months) WHERE id=$5 RETURNING *',[...values,supplierId]);
  await client.query('COMMIT');
  return result;
 } catch(error) {
  await client.query('ROLLBACK');
  throw error;
 } finally {
  client.release();
 }
}
app.get('/api/supplier-options',asyncRoute(async(req,res)=>res.json((await pool.query('SELECT id,name,warranty_months FROM suppliers ORDER BY name')).rows)));
app.get('/api/suppliers',asyncRoute(async(req,res)=>res.json((await pool.query('SELECT s.id,s.name,s.phone,s.address,s.warranty_months, EXISTS (SELECT 1 FROM products p WHERE p.supplier_id=s.id) AS delete_blocked FROM suppliers s ORDER BY s.name')).rows)));
app.post('/api/suppliers',asyncRoute(async(req,res)=>{const r=await saveSupplier(req.body);res.status(201).json(r.rows[0]);}));
app.put('/api/suppliers/:id',asyncRoute(async(req,res)=>missing(res,await saveSupplier(req.body,id(req.params.id) || 0))));
app.delete('/api/suppliers/:id',asyncRoute(async(req,res)=>missing(res,await pool.query('DELETE FROM suppliers WHERE id=$1 RETURNING id',[id(req.params.id)]))));
app.get('/api/customers', asyncRoute(async(req,res)=>res.json((await pool.query('SELECT c.*, (EXISTS (SELECT 1 FROM products p WHERE p.customer_id=c.id) OR EXISTS (SELECT 1 FROM sales s WHERE s.customer_id=c.id)) AS delete_blocked FROM customers c ORDER BY c.name')).rows)));
app.post('/api/customers', asyncRoute(async(req,res)=>{
 const values=[required(req.body.name,'Customer name'),clean(req.body.phone),clean(req.body.address)];
 const client=await pool.connect();
 try {
  await client.query('BEGIN');
  await checkPhoneAvailable(client,'customer',values[1],null);
  const result=await client.query('INSERT INTO customers(name,phone,address) VALUES($1,$2,$3) RETURNING *',values);
  await client.query('COMMIT');
  res.status(201).json(result.rows[0]);
 } catch(error) {
  await client.query('ROLLBACK');
  throw error;
 } finally {
  client.release();
 }
}));
app.put('/api/customers/:id', asyncRoute(async(req,res)=>{const c=await pool.connect(); try {await c.query('BEGIN'); await checkPhoneAvailable(c,'customer',clean(req.body.phone),id(req.params.id)); const r=await c.query('UPDATE customers SET name=$1,phone=$2,address=$3 WHERE id=$4 RETURNING *',[required(req.body.name,'Customer name'),clean(req.body.phone),clean(req.body.address),id(req.params.id)]); if(r.rowCount) await c.query('UPDATE products SET customer_name=$1 WHERE customer_id=$2',[r.rows[0].name,r.rows[0].id]); await c.query('COMMIT'); missing(res,r);} catch(e){await c.query('ROLLBACK');throw e;} finally{c.release();}}));
app.delete('/api/customers/:id', asyncRoute(async(req,res)=>missing(res,await pool.query('DELETE FROM customers WHERE id=$1 RETURNING id',[id(req.params.id)]))));
const allowedPermissions = ['suppliers.read','suppliers.create','suppliers.update','suppliers.delete','customers.read','customers.create','customers.update','customers.delete','products.read','products.create','products.update','products.delete','products.sale','categories.read','categories.create','categories.update','categories.delete','users.read','users.create','users.update','users.delete','roles.manage'];
function roleValues(body) { const name=required(body.name,'Role name'); if(!Array.isArray(body.permissions)||body.permissions.some(p=>!allowedPermissions.includes(p))){const e=new Error('Invalid permissions');e.status=400;throw e;} return [name, [...new Set(body.permissions)]]; }
app.get('/api/roles',asyncRoute(async(req,res)=>res.json((await pool.query('SELECT * FROM roles ORDER BY name')).rows)));
app.post('/api/roles',asyncRoute(async(req,res)=>{const r=await pool.query('INSERT INTO roles(name,permissions) VALUES($1,$2) RETURNING *',roleValues(req.body));res.status(201).json(r.rows[0]);}));
app.put('/api/roles/:id',asyncRoute(async(req,res)=>{const c=await pool.connect();try{await c.query('BEGIN');const r=await c.query('UPDATE roles SET name=$1,permissions=$2 WHERE id=$3 RETURNING *',[...roleValues(req.body),id(req.params.id)]);if(r.rowCount)await c.query('UPDATE app_users SET role=$1 WHERE role_id=$2',[r.rows[0].name,r.rows[0].id]);await c.query('COMMIT');missing(res,r);}catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}}));
app.delete('/api/roles/:id',asyncRoute(async(req,res)=>missing(res,await pool.query('DELETE FROM roles WHERE id=$1 RETURNING id',[id(req.params.id)]))));
app.get('/api/users', asyncRoute(async(req,res)=>res.json((await pool.query('SELECT id,name,email,role,role_id FROM app_users ORDER BY name')).rows)));
const userValues = b => [required(b.name,'Name'),required(b.email,'Email').toLowerCase(),id(b.role_id)];
app.post('/api/users',asyncRoute(async(req,res)=>{const password=await hashPassword(req.body.password).catch(e=>{e.status=400;throw e;});const r=await pool.query('INSERT INTO app_users(name,email,role_id,role,password_hash) SELECT $1,$2,id,name,$4 FROM roles WHERE id=$3 RETURNING id,name,email,role,role_id',[...userValues(req.body),password]);if(!r.rowCount)return res.status(400).json({error:'Select a valid role'});res.status(201).json(r.rows[0]);}));
app.put('/api/users/:id',asyncRoute(async(req,res)=>{const password=req.body.password ? await hashPassword(req.body.password).catch(e=>{e.status=400;throw e;}) : null;const r=await pool.query('UPDATE app_users SET name=$1,email=$2,role_id=r.id,role=r.name,password_hash=COALESCE($5,app_users.password_hash) FROM roles r WHERE r.id=$3 AND app_users.id=$4 RETURNING app_users.id,app_users.name,app_users.email,app_users.role,app_users.role_id',[...userValues(req.body),id(req.params.id),password]);if(r.rowCount&&password)await pool.query('DELETE FROM auth_sessions WHERE user_id=$1',[id(req.params.id)]);if(!r.rowCount)return res.status(400).json({error:'User or role not found'});res.json(r.rows[0]);}));
app.delete('/api/users/:id',asyncRoute(async(req,res)=>missing(res,await pool.query('DELETE FROM app_users WHERE id=$1 RETURNING id',[id(req.params.id)]))));
const salesSortColumns = new Map([
  ['id', 's.id'], ['sold_at', 's.sold_at'], ['customer_name', 'lower(s.customer_name)'], ['total', 's.total'],
]);
app.get('/api/sales', asyncRoute(async (req, res) => {
  if (req.query.page !== undefined) {
    const page = Number(req.query.page);
    const from = clean(req.query.from);
    const to = clean(req.query.to);
    if (!Number.isSafeInteger(page) || page < 1 || (from && !validDate(from)) || (to && !validDate(to))) {
      return res.status(400).json({error:'Invalid sales page or date filter'});
    }
    const column = salesSortColumns.get(req.query.sort) || 's.id';
    const direction = req.query.direction === 'asc' ? 'ASC' : 'DESC';
    const order = `${column} ${direction} NULLS LAST, s.id DESC`;
    const {rows:[result]} = await pool.query(`
      WITH matching AS (
        SELECT s.id, s.customer_name, s.sold_at, s.total
        FROM sales s
        WHERE ($1 = '' OR strpos(lower('S-' || lpad(s.id::text, greatest(4, length(s.id::text)), '0')), lower($1)) > 0)
          AND ($2 = '' OR strpos(lower(s.customer_name), lower($2)) > 0)
          AND ($3::date IS NULL OR s.sold_at >= ($3::date::timestamp AT TIME ZONE 'Asia/Yangon'))
          AND ($4::date IS NULL OR s.sold_at < (($4::date + 1)::timestamp AT TIME ZONE 'Asia/Yangon'))
          AND NOT EXISTS (
            SELECT 1
            FROM (VALUES ($6::text, true), ($7::text, false)) AS filter(status, supplier)
            WHERE filter.status <> ''
              AND NOT EXISTS (
                SELECT 1
                FROM (VALUES (s.id)) AS sale(id)
                LEFT JOIN sale_items i ON i.sale_id = sale.id
                CROSS JOIN LATERAL (
                  SELECT CASE WHEN filter.supplier THEN i.supplier_warranty_until ELSE i.customer_warranty_until END
                    - (now() AT TIME ZONE 'Asia/Yangon')::date AS days_left
                ) AS warranty
                WHERE filter.status = CASE
                  WHEN warranty.days_left IS NULL THEN 'Not recorded'
                  WHEN warranty.days_left < 0 THEN 'Expired'
                  WHEN warranty.days_left = 0 THEN 'Expires today'
                  WHEN warranty.days_left <= 30 THEN 'Expiring soon'
                  ELSE 'Active'
                END
              )
          )
      ), summary AS (
        SELECT count(*) AS total_count, coalesce(sum(total), 0)::text AS filtered_total,
          CASE WHEN $8::boolean THEN (
            SELECT count(*) FROM sale_items i JOIN matching m ON m.id = i.sale_id
          ) END AS filtered_quantity,
          CASE WHEN $8::boolean THEN (
            SELECT coalesce(json_agg(monthly ORDER BY month), '[]'::json)
            FROM (
              SELECT to_char(m.sold_at AT TIME ZONE 'Asia/Yangon', 'YYYY-MM') AS month,
                sum(m.total)::text AS amount, sum(items.quantity)::int AS quantity
              FROM matching m
              CROSS JOIN LATERAL (
                SELECT count(*) AS quantity FROM sale_items WHERE sale_id = m.id
              ) items
              GROUP BY 1
            ) monthly
          ) END AS monthly_sales
        FROM matching
      ), selected_page AS (
        SELECT least($5::bigint, greatest(1, (total_count + 9) / 10)) AS page FROM summary
      ), page_sales AS (
        SELECT s.* FROM matching s
        ORDER BY ${order}
        LIMIT 10 OFFSET (SELECT (page - 1) * 10 FROM selected_page)
      )
      SELECT summary.total_count::text, summary.filtered_total, summary.filtered_quantity, summary.monthly_sales, selected_page.page::text,
        coalesce((
          SELECT json_agg(json_build_object(
            'id', s.id::text, 'customer_name', s.customer_name, 'sold_at', s.sold_at,
            'total', s.total::text, 'warranties', items.warranties
          ) ORDER BY ${order})
          FROM page_sales s
          CROSS JOIN LATERAL (
            SELECT coalesce(json_agg(json_build_object(
              'product_code', i.product_code, 'supplier_until', i.supplier_warranty_until,
              'customer_until', i.customer_warranty_until
            ) ORDER BY i.id), '[]'::json) AS warranties
            FROM sale_items i
            WHERE i.sale_id = s.id
          ) items
        ), '[]'::json) AS rows
      FROM summary CROSS JOIN selected_page
    `, [
      clean(req.query.invoice), clean(req.query.customer), from || null, to || null, page,
      clean(req.query.supplierStatus), clean(req.query.customerStatus),
      req.query.includeQuantity === 'true',
    ]);
    return res.json({
      rows: result.rows, totalCount: Number(result.total_count),
      filteredTotal: result.filtered_total, page: Number(result.page),
      ...(result.filtered_quantity == null ? {} : {filteredQuantity: Number(result.filtered_quantity), monthlySales: result.monthly_sales}),
    });
  }
  const result = await pool.query(`
    SELECT s.id, s.customer_name, s.sold_at, s.total,
      COALESCE(json_agg(json_build_object(
        'product_code', i.product_code,
        'supplier_until', i.supplier_warranty_until,
        'customer_until', i.customer_warranty_until
      ) ORDER BY i.id) FILTER (WHERE i.id IS NOT NULL), '[]'::json) AS warranties
    FROM sales s
    LEFT JOIN sale_items i ON i.sale_id = s.id
    GROUP BY s.id
    ORDER BY s.id DESC
  `);
  res.json(result.rows);
}));
app.get('/api/sales/:id', asyncRoute(async (req, res) => {
  const sale = await pool.query('SELECT * FROM sales WHERE id=$1', [id(req.params.id)]);
  if (!sale.rowCount) return res.status(404).json({error:'Sale not found'});
  const items = await pool.query(`
    SELECT i.product_code, i.product_name, i.unit_price,
      to_char(i.supplier_warranty_until, 'YYYY-MM-DD') AS supplier_warranty_until,
      i.supplier_warranty_source,
      to_char(i.customer_warranty_until, 'YYYY-MM-DD') AS customer_warranty_until
    FROM sale_items i
    WHERE i.sale_id = $1
    ORDER BY i.id
  `, [sale.rows[0].id]);
  res.json({...sale.rows[0], items:items.rows});
}));
app.post('/api/sales',asyncRoute(async(req,res)=>{
 const customerId=id(req.body.customer_id), items=req.body.items;
 if(!customerId || !Array.isArray(items) || items.length<1 || items.length>200) return res.status(400).json({error:'Select a customer and at least one product'});
 const parsed = items.map(item => {
  const code = required(item?.product_code, 'Barcode');
  const price = productPrice(item.unit_price, 'Price');
  if (price === null) required('', 'Price');
  const months = String(item.customer_warranty_months ?? '').trim();
  if (months && (!/^\d{1,4}$/.test(months) || Number(months) < 1 || Number(months) > 1200)) {
   const error = new Error('Customer warranty must be a whole number from 1 to 1200 months');
   error.status = 400;
   throw error;
  }
  const warrantyUntil = item.customer_warranty_until ?? '';
  if (warrantyUntil !== '' && (!validDate(warrantyUntil) || months)) {
   const error = new Error('Enter a valid customer warranty expiry date or a duration in months');
   error.status = 400;
   throw error;
  }
  return { code, price, warrantyMonths: months ? Number(months) : null, warrantyUntil: warrantyUntil || null };
 });
 if(new Set(parsed.map(item=>item.code)).size!==parsed.length)return res.status(400).json({error:'Each barcode can only be added once'});
 const c=await pool.connect();try{
  await c.query('BEGIN');
  const customer=await c.query('SELECT id,name,phone,address FROM customers WHERE id=$1',[customerId]);if(!customer.rowCount){const e=new Error('Customer not found');e.status=400;throw e;}
  const products=await c.query("SELECT id,product_code,product_name,status,warranty_months,to_char(warranty_to,'YYYY-MM-DD') AS supplier_warranty_until FROM products WHERE product_code = ANY($1::text[]) ORDER BY id FOR UPDATE",[parsed.map(item=>item.code)]);
  if(products.rowCount!==parsed.length || products.rows.some(product=>product.status!=='AVAILABLE')){const e=new Error('One or more products are unavailable or the barcode was not found');e.status=409;throw e;}
  const cust=customer.rows[0];
  const {warranty_start_date: warrantyStartDate, ...sale}=(await c.query(`
    INSERT INTO sales(customer_id,customer_name,customer_phone,customer_address,total)
    VALUES($1,$2,$3,$4,0)
    RETURNING *, to_char(sold_at AT TIME ZONE 'Asia/Yangon','YYYY-MM-DD') AS warranty_start_date
  `,[cust.id,cust.name,cust.phone,cust.address])).rows[0];
  for (const item of parsed) {
   const product = products.rows.find(row => row.product_code === item.code);
   if (item.warrantyUntil && item.warrantyUntil < warrantyStartDate) {
    const error = new Error(`Customer warranty for ${item.code} cannot end before the sale date (${warrantyStartDate})`);
    error.status = 400;
    throw error;
   }
   await c.query(`
     INSERT INTO sale_items(sale_id, product_id, product_code, product_name, unit_price,
       customer_warranty_until, supplier_warranty_until, supplier_warranty_source, customer_warranty_months)
     SELECT id, $2, $3, $4, $5,
       COALESCE($7::date, ((sold_at AT TIME ZONE 'Asia/Yangon')::date + make_interval(months => $6::integer))::date),
       $8::date, 'checkout', $9::integer
     FROM sales WHERE id = $1
   `, [sale.id, product.id, product.product_code, product.product_name || '', item.price, item.warrantyMonths, item.warrantyUntil, product.supplier_warranty_until, item.warrantyMonths ?? (item.warrantyUntil ? product.warranty_months : null)]);
  }
  await c.query("UPDATE products SET status='SOLD',customer_id=$1,customer_name=$2,sold_date=$3 WHERE id=ANY($4::integer[])",[cust.id,cust.name,sale.sold_at,products.rows.map(product=>product.id)]);
  const updated=await c.query('UPDATE sales SET total=(SELECT COALESCE(SUM(unit_price),0) FROM sale_items WHERE sale_id=$1) WHERE id=$1 RETURNING *',[sale.id]);
  const rows=await c.query('SELECT product_code,product_name,unit_price FROM sale_items WHERE sale_id=$1 ORDER BY id',[sale.id]);await c.query('COMMIT');res.status(201).json({...updated.rows[0],items:rows.rows});
 }catch(error){await c.query('ROLLBACK');throw error;}finally{c.release();}
}));
app.get('/api/products', asyncRoute(async(req,res)=>{const params=[]; let sql='SELECT products.*, to_char(products.warranty_from, \'YYYY-MM-DD\') AS warranty_from, to_char(products.warranty_to, \'YYYY-MM-DD\') AS warranty_to, product_models.name AS model_name, suppliers.name AS supplier_name FROM products LEFT JOIN product_models ON product_models.id=products.model_id LEFT JOIN suppliers ON suppliers.id=products.supplier_id WHERE true'; if(clean(req.query.search)){params.push('%'+clean(req.query.search)+'%'); sql+=` AND (product_code ILIKE $${params.length} OR product_name ILIKE $${params.length} OR customer_name ILIKE $${params.length})`;} if(req.query.status && req.query.status!=='ALL'){params.push(req.query.status);sql+=` AND status=$${params.length}`;} if(req.query.category && req.query.category!=='ALL'){params.push(req.query.category);sql+=` AND products.category_id=$${params.length}`;} res.json((await pool.query(sql+' ORDER BY products.id DESC',params)).rows);}));
app.get('/api/products/dashboard-summary', asyncRoute(async(req,res)=>{
 if(!req.user.permissions.includes('customers.read')) return res.status(403).json({error:'Permission denied'});
 const {rows:[summary]}=await pool.query(`
  SELECT count(*)::int AS "totalProducts",
    (count(*) FILTER (WHERE status='AVAILABLE'))::int AS "availableProducts",
    (count(*) FILTER (WHERE status='SOLD'))::int AS "soldProducts",
    (SELECT count(*)::int FROM customers) AS "totalCustomers",
    (count(DISTINCT customer_id) FILTER (WHERE status='SOLD'))::int AS "customersWithPurchases"
  FROM products
 `);
 res.json(summary);
}));
app.get('/api/products/:id', asyncRoute(async(req,res)=>{
 const result=await pool.query(`
  SELECT products.*,
    to_char(products.warranty_from, 'YYYY-MM-DD') AS warranty_from,
    to_char(products.warranty_to, 'YYYY-MM-DD') AS warranty_to,
    product_models.name AS model_name,
    suppliers.name AS supplier_name,
    latest_sale.unit_price AS sold_unit_price,
    to_char(latest_sale.customer_warranty_until, 'YYYY-MM-DD') AS customer_warranty_until
  FROM products
  LEFT JOIN product_models ON product_models.id=products.model_id
  LEFT JOIN suppliers ON suppliers.id=products.supplier_id
  LEFT JOIN LATERAL (
    SELECT sale_items.customer_warranty_until, sale_items.unit_price
    FROM sale_items
    WHERE sale_items.product_id=products.id
    ORDER BY sale_items.sale_id DESC
    LIMIT 1
  ) latest_sale ON products.status='SOLD'
  WHERE products.id=$1
 `,[id(req.params.id)]);
 missing(res,result);
}));
app.post('/api/products',asyncRoute(async(req,res)=>{const warranty=warrantyValues(req.body);const r=await pool.query('INSERT INTO products (category_id,category,product_code,product_name,remark,model_id,supplier_id,purchase_price,sale_price,warranty_from,warranty_to,real_warranty_days,warranty_months) SELECT id,name,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12 FROM categories WHERE id=$1 AND ($5::integer IS NULL OR EXISTS (SELECT 1 FROM product_models WHERE id=$5 AND category_id=categories.id)) RETURNING *',[id(req.body.category_id),required(req.body.product_code,'Product code / barcode'),required(req.body.product_name,'Product name'),clean(req.body.remark),id(req.body.model_id),id(req.body.supplier_id),productPrice(req.body.purchase_price,'Purchase price'),productPrice(req.body.sale_price,'Sale price'),...warranty,warrantyMonths(req.body.warranty_months)]); if(!r.rowCount)return res.status(400).json({error:'Choose a valid category and matching model'});res.status(201).json(r.rows[0]);}));
app.put('/api/products/:id',asyncRoute(async(req,res)=>{const productId=id(req.params.id);const hasWarranty=Object.prototype.hasOwnProperty.call(req.body,'warranty_from')||Object.prototype.hasOwnProperty.call(req.body,'warranty_to');const warranty=hasWarranty?warrantyValues(req.body):[null,null,null];const r=await pool.query('UPDATE products SET category_id=c.id,category=c.name,product_code=$2,product_name=$3,remark=$4,model_id=$6,supplier_id=CASE WHEN $8::boolean THEN $7::integer ELSE products.supplier_id END,purchase_price=CASE WHEN $11::boolean THEN $9::numeric ELSE products.purchase_price END,sale_price=CASE WHEN $12::boolean THEN $10::numeric ELSE products.sale_price END,warranty_from=CASE WHEN $16::boolean THEN $13::date ELSE products.warranty_from END,warranty_to=CASE WHEN $16::boolean THEN $14::date ELSE products.warranty_to END,real_warranty_days=CASE WHEN $16::boolean THEN $15::integer ELSE products.real_warranty_days END,warranty_months=CASE WHEN $18::boolean THEN $17::integer ELSE products.warranty_months END FROM categories c WHERE products.id=$1 AND products.status<>\'SOLD\' AND c.id=$5 AND ($6::integer IS NULL OR EXISTS (SELECT 1 FROM product_models WHERE id=$6 AND category_id=c.id)) RETURNING products.*',[productId,required(req.body.product_code,'Product code / barcode'),required(req.body.product_name,'Product name'),clean(req.body.remark),id(req.body.category_id),id(req.body.model_id),id(req.body.supplier_id),Object.prototype.hasOwnProperty.call(req.body,'supplier_id'),productPrice(req.body.purchase_price,'Purchase price'),productPrice(req.body.sale_price,'Sale price'),Object.prototype.hasOwnProperty.call(req.body,'purchase_price'),Object.prototype.hasOwnProperty.call(req.body,'sale_price'),...warranty,hasWarranty,warrantyMonths(req.body.warranty_months),Object.prototype.hasOwnProperty.call(req.body,'warranty_months')]); if(!r.rowCount){const current=await pool.query('SELECT status FROM products WHERE id=$1',[productId]);if(current.rows[0]?.status==='SOLD')return res.status(409).json({error:'Sold products cannot be edited.'});} missing(res,r);}));
app.put('/api/products/:id/sale',asyncRoute(async(req,res)=>{if(!['SOLD','AVAILABLE'].includes(req.body.status)) return res.status(400).json({error:'Invalid status'}); if(req.body.status==='SOLD'){const r=await pool.query("UPDATE products SET status='SOLD',customer_id=c.id,customer_name=c.name,sold_date=NOW() FROM customers c WHERE products.id=$1 AND c.id=$2 AND products.status='AVAILABLE' RETURNING products.*",[id(req.params.id),id(req.body.customer_id)]); if(!r.rowCount)return res.status(400).json({error:'Product must be available and a valid customer must be selected'}); return res.json(r.rows[0]);} missing(res,await pool.query("UPDATE products SET status='AVAILABLE',customer_id=NULL,customer_name=NULL,sold_date=NULL WHERE id=$1 AND NOT EXISTS (SELECT 1 FROM sale_items WHERE product_id=products.id) RETURNING *",[id(req.params.id)]));}));
app.delete('/api/products/:id',asyncRoute(async(req,res)=>{
  const productId=id(req.params.id);
  const result=await pool.query("DELETE FROM products WHERE id=$1 AND status<>'SOLD' RETURNING id",[productId]);
  if(!result.rowCount){
    const current=await pool.query('SELECT status FROM products WHERE id=$1',[productId]);
    if(current.rows[0]?.status==='SOLD') return res.status(409).json({error:'Sold products cannot be deleted.'});
  }
  missing(res,result);
}));
app.use((err,req,res,next)=>{console.error(err); if(err.code==='23505') return res.status(409).json({error:'This value already exists'}); if(err.code==='23503') return res.status(409).json({error:'This record is in use and cannot be deleted'}); res.status(err.status||500).json({error:err.status?err.message:'Server error'});});
async function start() {
  if (process.env.SEED_ADMIN === 'true') {
    const created = await seedAdmin(pool, {
      name: process.env.ADMIN_NAME,
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
    });
    console.log(created ? 'Admin account created.' : 'Admin seeding skipped because a login already exists.');
  }

  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`Backend running on http://localhost:${port}`));
}

module.exports = app;

if (require.main === module && process.env.VERCEL !== '1') {
  start().catch(async (error) => {
    console.error('Backend startup failed:', error.code || error.message);
    process.exitCode = 1;
    await pool.end();
  });
}
