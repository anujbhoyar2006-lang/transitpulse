import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import crypto from 'node:crypto';
import { corsOrigins } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { publicLimiter } from './middleware/rateLimit.js';
import { pool } from './shared/database/pool.js';
import { logger } from './shared/logger/logger.js';
import { assignmentsRouter } from './modules/assignments/assignments.routes.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { etaRouter } from './modules/eta/eta.routes.js';
import { gpsRouter } from './modules/gps/gps.routes.js';
import { positionsRouter } from './modules/positions/positions.routes.js';
import { transportRouter } from './modules/transport/transport.routes.js';
import { tripsRouter } from './modules/trips/trips.routes.js';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(pinoHttp({ logger, genReqId: (req) => (req.headers['x-request-id'] as string) ?? crypto.randomUUID() }));
  app.use(helmet());
  app.use(cors({ origin: corsOrigins }));
  app.use(express.json({ limit: '512kb' })); // ~200 points/batch fits comfortably

  app.get('/health', async (_req, res) => {
    try { await pool.query('SELECT 1'); res.json({ status: 'ok' }); }
    catch { res.status(503).json({ status: 'degraded', db: 'down' }); }
  });

  app.use(publicLimiter);
  app.use(authRouter);
  app.use(transportRouter);      // passenger catalog
  app.use(positionsRouter);      // passenger live positions
  app.use(etaRouter);            // passenger ETAs
  app.use(assignmentsRouter);    // driver
  app.use(tripsRouter);          // driver
  app.use(gpsRouter);            // driver

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
