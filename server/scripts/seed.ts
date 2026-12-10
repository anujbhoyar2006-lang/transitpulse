import { env } from '../src/config/env.js';
import { pool } from '../src/shared/database/pool.js';
import { seedDemo, seedReference } from '../seeds/seed-lib.js';

(async () => {
  const report = await seedReference(pool);
  console.log(`Seeded ${report.routes} routes, ${report.stops} stops (${report.withCoords} with coordinates), ${report.routeStops} route-stop rows.`);
  report.warnings.forEach((w) => console.warn('  ! ' + w));
  if (env.SEED_DEMO === 'true') {
    if (env.NODE_ENV === 'production') throw new Error('Refusing to seed demo drivers in production');
    if (!env.DEMO_DRIVER_PASSWORD) throw new Error('Set DEMO_DRIVER_PASSWORD to seed demo drivers');
    console.log('Demo drivers (password from DEMO_DRIVER_PASSWORD):');
    console.table(await seedDemo(pool, env.DEMO_DRIVER_PASSWORD));
  }
})().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => pool.end());
