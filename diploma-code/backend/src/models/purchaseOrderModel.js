import { pool } from '../db/pool.js';

export async function listPurchaseOrders() {
  const { rows } = await pool.query(
    `SELECT po.*, s.name AS supplier_name
     FROM purchase_orders po
     JOIN suppliers s ON s.id = po.supplier_id
     ORDER BY po.date DESC`
  );
  return rows;
}

export async function createPurchaseOrder({ supplierId, status = 'Created', items = [] }) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows: orderRows } = await client.query(
      `INSERT INTO purchase_orders(supplier_id, status)
       VALUES ($1, $2)
       RETURNING *`,
      [supplierId, status]
    );
    const order = orderRows[0];

    for (const it of items) {
      await client.query(
        `INSERT INTO purchase_items(purchase_id, product_id, quantity, price)
         VALUES ($1, $2, $3, $4)`,
        [order.id, it.productId, it.quantity, it.price ?? 0]
      );
    }

    await client.query('COMMIT');
    return order;
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

export async function getPurchaseItems(purchaseId) {
  const { rows } = await pool.query(
    `SELECT pi.*, p.name AS product_name
     FROM purchase_items pi
     JOIN products p ON p.id = pi.product_id
     WHERE pi.purchase_id = $1
     ORDER BY pi.id`,
    [purchaseId]
  );
  return rows;
}

