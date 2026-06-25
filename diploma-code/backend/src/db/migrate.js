import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from './pool.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function ensureMigrationsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id SERIAL PRIMARY KEY,
      filename TEXT NOT NULL UNIQUE,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}

async function appliedFilenames() {
  const { rows } = await pool.query(`SELECT filename FROM _migrations ORDER BY id`);
  return new Set(rows.map((r) => r.filename));
}

async function applyMigration(filename, sql) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(sql);
    await client.query(`INSERT INTO _migrations(filename) VALUES ($1)`, [filename]);
    await client.query('COMMIT');
    console.log(`Applied migration: ${filename}`);
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

async function main() {
  await ensureMigrationsTable();
  const done = await appliedFilenames();

  const migrationsDir = path.resolve(__dirname, '../../../database/migrations');
  const entries = await fs.readdir(migrationsDir);
  const files = entries.filter((f) => f.endsWith('.sql')).sort();

  for (const f of files) {
    if (done.has(f)) continue;
    const sql = await fs.readFile(path.join(migrationsDir, f), 'utf8');
    await applyMigration(f, sql);
  }

  console.log('Migrations complete.');
  await pool.end();
}

main().catch(async (e) => {
  console.error(e);
  try {
    await pool.end();
  } catch {
    // ignore
  }
  process.exit(1);
});

