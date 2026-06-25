import { pool } from '../db/pool.js';

export async function listMovements(limit = 50) {
  const { rows } = await pool.query(
    `SELECT sm.*, p.name AS product_name
     FROM stock_movements sm
     JOIN products p ON p.id = sm.product_id
     ORDER BY sm.date DESC
     LIMIT $1`,
    [limit]
  );
  return rows;
}

export async function createMovement({ productId, type, quantity }) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { rows: productRows } = await client.query('SELECT * FROM products WHERE id=$1 FOR UPDATE', [
      productId,
    ]);
    const product = productRows[0];
    if (!product) throw Object.assign(new Error('Product not found'), { status: 404 });

    const newQty =
      type === 'income' ? product.quantity + quantity : Math.max(0, product.quantity - quantity);

    await client.query('UPDATE products SET quantity=$2 WHERE id=$1', [productId, newQty]);

    const { rows } = await client.query(
      `INSERT INTO stock_movements(product_id, type, quantity)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [productId, type, quantity]
    );

    await client.query('COMMIT');
    return rows[0];
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

