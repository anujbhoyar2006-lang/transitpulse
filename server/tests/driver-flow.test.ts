import request from 'supertest';
import { beforeEach, describe, expect, it, afterAll } from 'vitest';
import crypto from 'node:crypto';
import { app, login, pt, resetRuntimeData, startTrip, upload } from './helpers.js';
import { pool } from '../src/shared/database/pool.js';

beforeEach(resetRuntimeData);
afterAll(() => pool.end());

describe('auth', () => {
  it('rejects bad credentials and unauthenticated access', async () => {
    await request(app).post('/auth/driver/login').send({ employeeCode: 'D001', password: 'wrong' }).expect(401);
    await request(app).post('/auth/driver/login').send({ employeeCode: 'NOPE', password: 'x' }).expect(401);
    await request(app).get('/driver/me').expect(401);
    await request(app).get('/driver/me').set('Authorization', 'Bearer garbage').expect(401);
  });

  it('logs in, returns profile without secrets, and rotates refresh tokens', async () => {
    const s = await login('D001');
    const me = await request(app).get('/driver/me').set(s.auth).expect(200);
    expect(me.body).toMatchObject({ employeeCode: 'D001' });
    expect(JSON.stringify(me.body)).not.toMatch(/password/i);

    const r1 = await request(app).post('/auth/refresh').send({ refreshToken: s.refreshToken }).expect(200);
    expect(r1.body.refreshToken).not.toBe(s.refreshToken);
    await request(app).post('/auth/refresh').send({ refreshToken: s.refreshToken }).expect(401); // replay
    await request(app).post('/auth/logout').send({ refreshToken: r1.body.refreshToken }).expect(204);
    await request(app).post('/auth/refresh').send({ refreshToken: r1.body.refreshToken }).expect(401);
  });

  it('driver only sees their own assignment', async () => {
    const a = await request(app).get('/driver/assignment/current').set((await login('D001')).auth).expect(200);
    const b = await request(app).get('/driver/assignment/current').set((await login('D002')).auth).expect(200);
    expect(a.body.route.code).toBe('R1');
    expect(b.body.route.code).toBe('R2');
  });
});

describe('trip lifecycle', () => {
  it('starts, rejects a second concurrent trip, completes, rejects invalid transitions', async () => {
    const { session, trip, res } = await startTrip('D001');
    expect(res.status).toBe(201);
    expect(trip.status).toBe('active');
    const again = await request(app).post('/trips').set(session.auth).send({}).expect(409);
    expect(again.body.error).toMatchObject({ code: 'TRIP_ALREADY_ACTIVE', details: { tripId: trip.id } });

    const done = await request(app).post(`/trips/${trip.id}/complete`).set(session.auth).send({}).expect(200);
    expect(done.body.status).toBe('completed');
    await request(app).post(`/trips/${trip.id}/complete`).set(session.auth).send({}).expect(409);
  });

  it("cannot read, complete or upload to another driver's trip, nor start their assignment", async () => {
    const { trip } = await startTrip('D001');
    const other = await login('D002');
    await request(app).get(`/trips/${trip.id}`).set(other.auth).expect(404);
    await request(app).post(`/trips/${trip.id}/complete`).set(other.auth).send({}).expect(404);
    await upload(trip.id, other.auth, [pt()]).expect(404);
    const a1 = (await request(app).get('/driver/assignment/current').set((await login('D001')).auth)).body;
    await request(app).post('/trips').set(other.auth).send({ assignmentId: a1.id }).expect(403);
  });
});

describe('GPS ingestion', () => {
  it('accepts a batch, is idempotent on retry, and returns per-event acks', async () => {
    const { session, trip } = await startTrip();
    const points = [pt(), pt({}, 4), pt({}, 3)];
    const batchId = crypto.randomUUID();
    const first = await upload(trip.id, session.auth, points, batchId).expect(200);
    expect(first.body.summary).toEqual({ accepted: 3, duplicate: 0, rejected: 0 });
    const retry = await upload(trip.id, session.auth, points, batchId).expect(200);
    expect(retry.body.summary).toEqual({ accepted: 0, duplicate: 3, rejected: 0 });
    expect(retry.body.acks.map((a: any) => a.clientEventId)).toEqual(points.map((p) => p.clientEventId));
    const { rows } = await pool.query('SELECT count(*)::int n FROM gps_points WHERE trip_id=$1', [trip.id]);
    expect(rows[0].n).toBe(3);
    const b = await pool.query('SELECT attempts FROM gps_sync_batches WHERE client_batch_id=$1', [batchId]);
    expect(b.rows[0].attempts).toBe(2);
  });

  it('handles a partial batch: bad points are rejected individually, good ones persist', async () => {
    const { session, trip } = await startTrip();
    const res = await upload(trip.id, session.auth, [
      pt(),
      pt({ lat: 123 }),                                   // impossible coordinate
      pt({ recordedAt: new Date(Date.now() + 3_600_000).toISOString() }), // future
      pt({ accuracyM: 5000 }),                            // poor accuracy
      { clientEventId: crypto.randomUUID(), nonsense: true },
    ]).expect(200);
    expect(res.body.acks.map((a: any) => a.reason ?? a.status)).toEqual([
      'accepted', 'invalid_payload', 'timestamp_in_future', 'accuracy_too_low', 'invalid_payload',
    ]);
  });

  it('dedupes repeated event ids inside one batch', async () => {
    const { session, trip } = await startTrip();
    const p = pt();
    const res = await upload(trip.id, session.auth, [p, p]).expect(200);
    expect(res.body.acks.map((a: any) => a.status)).toEqual(['accepted', 'duplicate']);
  });

  it('keeps out-of-order history but never moves the latest position backwards', async () => {
    const { session, trip } = await startTrip();
    const newer = pt({ lat: 21.155, lon: 79.081 }, 2);
    await upload(trip.id, session.auth, [newer]).expect(200);
    const older = pt({ lat: 21.2, lon: 79.07 }, 20);
    const res = await upload(trip.id, session.auth, [older]).expect(200);
    expect(res.body.summary.accepted).toBe(1); // retained in history
    const busId = trip.busId;
    const pos = await request(app).get(`/buses/${busId}/position`).expect(200);
    expect(pos.body.position.lat).toBeCloseTo(21.155, 5);
    expect(pos.body.freshness).toBe('live');
  });

  it('marks old positions stale/offline instead of live', async () => {
    const { session, trip } = await startTrip();
    await pool.query(`UPDATE trips SET started_at = now() - interval '1 hour' WHERE id = $1`, [trip.id]);
    await upload(trip.id, session.auth, [pt({}, 120)]).expect(200);
    const stale = await request(app).get(`/buses/${trip.busId}/position`).expect(200);
    expect(stale.body.freshness).toBe('stale');
    await pool.query(`UPDATE latest_bus_positions SET observed_at = now() - interval '30 minutes'`);
    const off = await request(app).get(`/buses/${trip.busId}/position`).expect(200);
    expect(off.body.freshness).toBe('offline');
  });

  it('lists active vehicles on a route and hides driver identity', async () => {
    const { session, trip } = await startTrip();
    await upload(trip.id, session.auth, [pt()]).expect(200);
    const { body } = await request(app).get(`/routes/${trip.routeId}/vehicles`).expect(200);
    expect(body.vehicles).toHaveLength(1);
    expect(JSON.stringify(body)).not.toMatch(/driver|employee|D001/i);
  });

  it('applies the late-upload policy after trip completion', async () => {
    const { session, trip } = await startTrip();
    const during = pt({}, 3);
    await request(app).post(`/trips/${trip.id}/complete`).set(session.auth).send({}).expect(200);
    const afterEnd = pt({ recordedAt: new Date(Date.now() + 60_000).toISOString() });
    const res = await upload(trip.id, session.auth, [during, afterEnd]).expect(200);
    expect(res.body.acks.map((a: any) => a.reason ?? a.status)).toEqual(['accepted', 'recorded_after_trip_end']);
    expect((await request(app).get(`/trips/${trip.id}`).set(session.auth)).body.status).toBe('completed'); // not reopened
    // latest position row is not created/updated by closed-trip uploads
    expect((await pool.query('SELECT count(*)::int n FROM latest_bus_positions')).rows[0].n).toBe(0);

    await pool.query(`UPDATE trips SET ended_at = now() - interval '3 hours', started_at = now() - interval '4 hours' WHERE id=$1`, [trip.id]);
    const expired = await upload(trip.id, session.auth, [pt({}, 3 * 3600 + 3590)]).expect(200);
    expect(expired.body.acks[0].reason).toBe('trip_closed_grace_expired');
  });

  it('rejects oversize batches and malformed envelopes', async () => {
    const { session, trip } = await startTrip();
    await upload(trip.id, session.auth, Array.from({ length: 201 }, () => pt())).expect(413);
    await request(app).post(`/trips/${trip.id}/gps-batches`).set(session.auth).send({ points: [] }).expect(400);
  });
});

describe('ETA', () => {
  it('publishes provisional ETAs for upcoming stops that have coordinates', async () => {
    const { session, trip } = await startTrip('D001');
    await upload(trip.id, session.auth, [pt({ lat: 21.1571, lon: 79.0797 })]).expect(200);
    let body: any;
    for (let i = 0; i < 20; i++) {
      body = (await request(app).get(`/trips/${trip.id}/etas`).expect(200)).body;
      if (body.etas.length) break;
      await new Promise((r) => setTimeout(r, 100));
    }
    expect(body.etas.length).toBeGreaterThan(0);
    expect(body.etas[0]).toMatchObject({ method: 'fallback' });
    expect(body.etas[0].confidence).toBeLessThan(0.6);
    const seqs = body.etas.map((e: any) => e.stopSequence);
    expect(seqs).toEqual([...seqs].sort((a: number, b: number) => a - b));
    const distances = body.etas.map((e: any) => e.distanceM);
    expect(distances).toEqual([...distances].sort((a: number, b: number) => a - b));
  });
});
