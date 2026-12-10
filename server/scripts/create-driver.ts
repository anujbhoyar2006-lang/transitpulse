// Usage: npm run driver:create -- <employeeCode> "<Full Name>" [phone]   (password read from DRIVER_PASSWORD env var)
import { pool } from '../src/shared/database/pool.js';
import { hashPassword } from '../src/modules/auth/auth.service.js';

const [code, name, phone] = process.argv.slice(2);
const password = process.env.DRIVER_PASSWORD;
(async () => {
  if (!code || !name || !password) throw new Error('Usage: DRIVER_PASSWORD=... npm run driver:create -- <code> "<name>" [phone]');
  if (password.length < 10) throw new Error('Password must be at least 10 characters');
  const r = await pool.query(
    `INSERT INTO drivers (employee_code, full_name, phone, password_hash) VALUES ($1,$2,$3,$4) RETURNING id`,
    [code, name, phone ?? null, await hashPassword(password)]);
  console.log('created driver', r.rows[0].id);
})().catch((e) => { console.error(e.message); process.exitCode = 1; }).finally(() => pool.end());
