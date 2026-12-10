// Usage: npm run assignment:create -- <employeeCode> <busRegistration> <routeCode> [validFromISO] [validUntilISO]
// Creates the bus if it does not exist yet. Audited via the row's created_at; run only from trusted maintenance hosts.
import { pool } from '../src/shared/database/pool.js';

const [code, reg, routeCode, from, until] = process.argv.slice(2);
(async () => {
  if (!code || !reg || !routeCode) throw new Error('Usage: assignment:create <employeeCode> <busRegistration> <routeCode> [from] [until]');
  const d = await pool.query('SELECT id FROM drivers WHERE employee_code=$1', [code]);
  const r = await pool.query('SELECT id FROM routes WHERE route_code=$1', [routeCode.toUpperCase()]);
  if (!d.rows[0]) throw new Error('driver not found');
  if (!r.rows[0]) throw new Error('route not found');
  const b = await pool.query(
    `INSERT INTO buses (registration_number) VALUES ($1) ON CONFLICT (registration_number) DO UPDATE SET registration_number = EXCLUDED.registration_number RETURNING id`, [reg]);
  // Overlap rule is an open question in the plan; warn rather than block.
  const overlap = await pool.query(
    `SELECT 1 FROM driver_assignments WHERE status='active' AND (driver_id=$1 OR bus_id=$2)
       AND tstzrange(valid_from, valid_until) && tstzrange($3::timestamptz, $4::timestamptz)`,
    [d.rows[0].id, b.rows[0].id, from ?? new Date().toISOString(), until ?? null]);
  if (overlap.rowCount) console.warn('warning: overlaps an existing active assignment for this driver or bus');
  const a = await pool.query(
    `INSERT INTO driver_assignments (driver_id, bus_id, route_id, valid_from, valid_until) VALUES ($1,$2,$3, COALESCE($4::timestamptz, now()), $5) RETURNING id`,
    [d.rows[0].id, b.rows[0].id, r.rows[0].id, from ?? null, until ?? null]);
  console.log('created assignment', a.rows[0].id);
})().catch((e) => { console.error(e.message); process.exitCode = 1; }).finally(() => pool.end());
