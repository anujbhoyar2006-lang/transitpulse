import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { pool, withTransaction } from '../../shared/database/pool.js';
import { AppError } from '../../shared/errors/AppError.js';
import { authRepository, type DriverRow } from './auth.repository.js';

// Compared against when the employee code is unknown so response time doesn't reveal valid codes.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

const sha256 = (s: string) => crypto.createHash('sha256').update(s).digest('hex');

export const hashPassword = (plain: string) => bcrypt.hash(plain, 12);

function issueAccessToken(driverId: string) {
  return jwt.sign({ role: 'driver' }, env.JWT_ACCESS_SECRET, {
    subject: driverId, algorithm: 'HS256', expiresIn: env.ACCESS_TOKEN_TTL_SECONDS,
  });
}

async function issueSession(db: typeof pool | import('pg').PoolClient, driverId: string) {
  const refreshToken = crypto.randomBytes(48).toString('base64url');
  const expiresAt = new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 86_400_000);
  await authRepository.insertRefreshToken(db, driverId, sha256(refreshToken), expiresAt);
  return { accessToken: issueAccessToken(driverId), refreshToken, expiresIn: env.ACCESS_TOKEN_TTL_SECONDS, tokenType: 'Bearer' as const };
}

export const publicDriver = (d: DriverRow) => ({ id: d.id, employeeCode: d.employee_code, fullName: d.full_name, phone: d.phone });

export const authService = {
  async login(employeeCode: string, password: string) {
    const driver = await authRepository.findDriverByCode(pool, employeeCode);
    const ok = await bcrypt.compare(password, driver?.password_hash ?? DUMMY_HASH);
    if (!driver || !ok || driver.status !== 'active') throw AppError.unauthorized('Invalid employee code or password');
    const session = await issueSession(pool, driver.id);
    return { ...session, driver: publicDriver(driver) };
  },

  async refresh(refreshToken: string) {
    return withTransaction(async (db) => {
      const driverId = await authRepository.consumeRefreshToken(db, sha256(refreshToken));
      if (!driverId) throw AppError.unauthorized('Invalid or expired refresh token');
      const driver = await authRepository.findDriverById(db, driverId);
      if (!driver || driver.status !== 'active') throw AppError.unauthorized('Account not active');
      return issueSession(db, driverId);
    });
  },

  async logout(refreshToken: string) {
    await authRepository.revokeByHash(pool, sha256(refreshToken));
  },
};
