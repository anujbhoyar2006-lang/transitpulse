import http from 'node:http';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { createGateway } from './modules/realtime/realtime.gateway.js';
import { pool } from './shared/database/pool.js';
import { logger } from './shared/logger/logger.js';
import { tripsService } from './modules/trips/trips.service.js';
const server = http.createServer(createApp());
const gateway = createGateway(server);

server.listen(env.PORT, () => logger.info(`TransitPulse API listening on :${env.PORT}`));

const sweep = async () => {
  try {
    const n = await tripsService.closeAbandoned();
    if (n > 0) logger.info({ closed: n }, 'auto-closed abandoned trips');
  } catch (err) {
    logger.error({ err }, 'abandoned-trip sweep failed');
  }
};
void sweep();
const sweepTimer = setInterval(sweep, env.TRIP_SWEEP_INTERVAL_SECONDS * 1000);
sweepTimer.unref();


async function shutdown(signal: string) {
  clearInterval(sweepTimer);
  logger.info({ signal }, 'shutting down');
  await gateway.close().catch(() => undefined);
  server.close(async () => { await pool.end(); process.exit(0); });
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
