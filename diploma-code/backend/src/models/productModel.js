import { pool } from '../db/pool.js';

export async function listProducts() {
  const { rows } = await pool.query(
    `SELECT p.*, c.name AS category_name
     FROM products p
     LEFT JOIN categories c ON c.id = p.category_id
     ORDER BY p.id DESC`
  );
  return rows;
}

export async function createProduct({ name, categoryId, quantity, price, minQuantity }) {
  const { rows } = await pool.query(
    `INSERT INTO products(name, category_id, quantity, price, min_quantity)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [name, categoryId ?? null, quantity ?? 0, price ?? 0, minQuantity ?? 0]
  );
  return rows[0];
}

export async function updateProduct(id, { name, categoryId, quantity, price, minQuantity }) {
  const { rows } = await pool.query(
    `UPDATE products
     SET name = $2,
         category_id = $3,
         quantity = $4,
         price = $5,
         min_quantity = $6
     WHERE id = $1
     RETURNING *`,
    [id, name, categoryId ?? null, quantity, price, minQuantity]
  );
  return rows[0] || null;
}

export async function deleteProduct(id) {
  const { rowCount } = await pool.query('DELETE FROM products WHERE id = $1', [id]);
  return rowCount > 0;
}

export async function getProductById(id) {
  const { rows } = await pool.query('SELECT * FROM products WHERE id = $1', [id]);
  return rows[0] || null;
}

export async function listLowStock() {
  const { rows } = await pool.query(
    `SELECT p.*, c.name AS category_name
     FROM products p
     LEFT JOIN categories c ON c.id = p.category_id
     WHERE p.quantity <= p.min_quantity
     ORDER BY p.quantity ASC`
  );
  return rows;
}

export async function totalStockQuantity() {
  const { rows } = await pool.query('SELECT COALESCE(SUM(quantity),0) AS total FROM products');
  return Number(rows[0]?.total ?? 0);
}

