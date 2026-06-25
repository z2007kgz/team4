import { pool } from '../db/pool.js';

export async function listCategories() {
  const { rows } = await pool.query('SELECT * FROM categories ORDER BY name');
  return rows;
}

export async function createCategory(name) {
  const { rows } = await pool.query(
    `INSERT INTO categories(name) VALUES ($1)
     ON CONFLICT(name) DO UPDATE SET name = EXCLUDED.name
     RETURNING *`,
    [name]
  );
  return rows[0];
}

