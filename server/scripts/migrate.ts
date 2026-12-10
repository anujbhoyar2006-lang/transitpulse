import { pool } from '../src/shared/database/pool.js';
import { runMigrations } from '../src/shared/database/migrate.js';

runMigrations(pool, console.log)
  .then(() => console.log('migrations up to date'))
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => pool.end());
