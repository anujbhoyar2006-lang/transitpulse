import 'dotenv/config';

import pg from 'pg';

const TEST_URL = process.env.TEST_DATABASE_URL ?? 'postgres://transitpulse:transitpulse@127.0.0.1:5432/transitpulse_test';

export default async function setup() {
  // Safety: this script DROPs the public schema. Only ever run it against a database named *_test.
  if (!/\/[^/?]*_test(\?|$)/.test(TEST_URL)) throw new Error(`Refusing to reset non-test database: ${TEST_URL}`);
  process.env.DATABASE_URL = TEST_URL; // must be set before the app modules (and dotenv) are imported
  process.env.JWT_ACCESS_SECRET ??= 'test-secret-test-secret-test-secret-123456';
  const { runMigrations } = await import('../src/shared/database/migrate.js');
  const { seedDemo, seedReference } = await import('../seeds/seed-lib.js');
  const pool = new pg.Pool({ connectionString: TEST_URL });
  await pool.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
  await runMigrations(pool);
  await seedReference(pool);
  await seedDemo(pool, 'TestPass123!');
  await pool.end();
}
