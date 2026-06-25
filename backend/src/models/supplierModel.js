import { pool } from '../db/pool.js';

export async function listSuppliers() {
  const { rows } = await pool.query('SELECT * FROM suppliers ORDER BY id DESC');
  return rows;
}

export async function createSupplier({ name, phone, email }) {
  const { rows } = await pool.query(
    `INSERT INTO suppliers(name, phone, email)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [name, phone ?? null, email ?? null]
  );
  return rows[0];
}

export async function updateSupplier(id, { name, phone, email }) {
  const { rows } = await pool.query(
    `UPDATE suppliers
     SET name=$2, phone=$3, email=$4
     WHERE id=$1
     RETURNING *`,
    [id, name, phone ?? null, email ?? null]
  );
  return rows[0] || null;
}

export async function deleteSupplier(id) {
  const { rowCount } = await pool.query('DELETE FROM suppliers WHERE id=$1', [id]);
  return rowCount > 0;
}

