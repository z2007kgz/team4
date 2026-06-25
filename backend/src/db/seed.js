import 'dotenv/config';
import bcrypt from 'bcrypt';
import { pool } from './pool.js';

async function main() {
  const email = 'admin@warehouse.local';
  const password = 'admin123';

  const { rows } = await pool.query('SELECT id FROM users WHERE email = $1 LIMIT 1', [email]);
  if (rows.length > 0) {
    console.log('Admin already exists.');
    await pool.end();
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await pool.query(
    `INSERT INTO users(name, email, password_hash, role)
     VALUES ($1, $2, $3, $4)`,
    ['Administrator', email, passwordHash, 'admin']
  );

  await pool.query(`INSERT INTO categories(name) VALUES ('General') ON CONFLICT DO NOTHING;`);

  console.log('Seed complete. Admin credentials:');
  console.log(`email: ${email}`);
  console.log(`password: ${password}`);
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

