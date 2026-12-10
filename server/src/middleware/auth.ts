import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../shared/errors/AppError.js';

export interface DriverClaims { sub: string; role: 'driver' }

declare module 'express-serve-static-core' {
  interface Request { driver?: { id: string } }
}

export const requireDriver: RequestHandler = (req, _res, next) => {
  const header = req.header('authorization');
  if (!header?.startsWith('Bearer ')) return next(AppError.unauthorized());
  try {
    const claims = jwt.verify(header.slice(7), env.JWT_ACCESS_SECRET, { algorithms: ['HS256'] }) as DriverClaims;
    if (claims.role !== 'driver' || !claims.sub) throw new Error('bad claims');
    req.driver = { id: claims.sub };
    next();
  } catch {
    next(AppError.unauthorized('Invalid or expired access token'));
  }
};
