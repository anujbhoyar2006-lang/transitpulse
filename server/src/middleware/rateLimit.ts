import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

const skip = () => env.NODE_ENV === 'test';
const handler = (_req: unknown, res: any) =>
  res.status(429).json({ error: { code: 'RATE_LIMITED', message: 'Too many requests, slow down' } });

export const loginLimiter = rateLimit({ windowMs: 15 * 60_000, limit: 10, standardHeaders: true, legacyHeaders: false, skip, handler });
export const gpsLimiter = rateLimit({ windowMs: 60_000, limit: 120, standardHeaders: true, legacyHeaders: false, skip, handler });
export const publicLimiter = rateLimit({ windowMs: 60_000, limit: 600, standardHeaders: true, legacyHeaders: false, skip, handler });
