import type { Queryable } from '../../shared/database/pool.js';

export interface DriverRow {
  id: string; employee_code: string; full_name: string; phone: string | null;
  password_hash: string; status: string;
}

export const authRepository = {
  async findDriverByCode(db: Queryable, code: string): Promise<DriverRow | undefined> {
    const r = await db.query<DriverRow>('SELECT * FROM drivers WHERE employee_code = $1', [code]);
    return r.rows[0];
  },
  async findDriverById(db: Queryable, id: string): Promise<DriverRow | undefined> {
    const r = await db.query<DriverRow>('SELECT * FROM drivers WHERE id = $1', [id]);
    return r.rows[0];
  },
  async insertRefreshToken(db: Queryable, driverId: string, hash: string, expiresAt: Date) {
    await db.query('INSERT INTO refresh_tokens (driver_id, token_hash, expires_at) VALUES ($1,$2,$3)', [driverId, hash, expiresAt]);
  },
  /** Atomically revoke a live token; returns driver id only if THIS call revoked it (rotation / replay protection). */
  async consumeRefreshToken(db: Queryable, hash: string): Promise<string | undefined> {
    const r = await db.query<{ driver_id: string }>(
      `UPDATE refresh_tokens SET revoked_at = now()
       WHERE token_hash = $1 AND revoked_at IS NULL AND expires_at > now()
       RETURNING driver_id`, [hash]);
    return r.rows[0]?.driver_id;
  },
  async revokeAllForDriver(db: Queryable, driverId: string) {
    await db.query('UPDATE refresh_tokens SET revoked_at = now() WHERE driver_id = $1 AND revoked_at IS NULL', [driverId]);
  },
  async revokeByHash(db: Queryable, hash: string) {
    await db.query('UPDATE refresh_tokens SET revoked_at = now() WHERE token_hash = $1 AND revoked_at IS NULL', [hash]);
  },
};
