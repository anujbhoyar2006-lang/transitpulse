import request from 'supertest';
import crypto from 'node:crypto';
import { createApp } from '../src/app.js';
import { pool } from '../src/shared/database/pool.js';

export const app = createApp();
export const PASSWORD = 'TestPass123!';

export async function resetRuntimeData() {
  await pool.query('TRUNCATE gps_sync_batches, bus_stop_etas, latest_bus_positions, gps_points, trips, refresh_tokens RESTART IDENTITY CASCADE');
}

export async function login(code = 'D001') {
  const r = await request(app).post('/auth/driver/login').send({ employeeCode: code, password: PASSWORD });
  return { ...r.body, auth: { Authorization: `Bearer ${r.body.accessToken}` } } as any;
}

export async function startTrip(code = 'D001') {
  const s = await login(code);
  const r = await request(app).post('/trips').set(s.auth).send({});
  return { session: s, trip: r.body, res: r };
}

export const pt = (over: Record<string, unknown> = {}, ageSeconds = 5) => ({
  clientEventId: crypto.randomUUID(),
  recordedAt: new Date(Date.now() - ageSeconds * 1000).toISOString(),
  lat: 21.156, lon: 79.0805, accuracyM: 8, speedMps: 6, headingDeg: 180,
  ...over,
});

export const upload = (tripId: string, auth: any, points: unknown[], batchId = crypto.randomUUID()) =>
  request(app).post(`/trips/${tripId}/gps-batches`).set(auth).send({ clientBatchId: batchId, points });
