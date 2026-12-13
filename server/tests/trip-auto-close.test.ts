import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { app, pt, resetRuntimeData, startTrip, upload } from './helpers.js';
import { pool } from '../src/shared/database/pool.js';
import { tripsService } from '../src/modules/trips/trips.service.js';
import { realtimeBus } from '../src/modules/realtime/realtime.bus.js';

beforeEach(resetRuntimeData);
afterAll(() => pool.end());

describe('auto-close of abandoned trips', () => {
  it('closes a trip with no GPS for the limit, frees the driver and announces the end', async () => {
    const { trip, session } = await startTrip('D001');
    await upload(trip.id, session.auth, [pt()]).expect(200);
    await pool.query(`UPDATE gps_points SET received_at = now() - interval '3 hours' WHERE trip_id = $1`, [trip.id]);
    await pool.query(`UPDATE trips SET started_at = now() - interval '4 hours' WHERE id = $1`, [trip.id]);

    const ended: any[] = [];
    const onEnded = (e: any) => ended.push(e);
    realtimeBus.on('trip-ended', onEnded);
    try {
      expect(await tripsService.closeAbandoned(120)).toBe(1);
    } finally {
      realtimeBus.off('trip-ended', onEnded);
    }

    expect(ended).toEqual([{ tripId: trip.id, busId: expect.any(String), routeId: expect.any(String) }]);
    const t = await request(app).get(`/trips/${trip.id}`).set(session.auth).expect(200);
    expect(t.body.status).toBe('completed');
    await request(app).post('/trips').set(session.auth).send({}).expect(201); // bus and driver are free again
  });

  it('keeps a trip open while GPS points keep arriving', async () => {
    const { trip, session } = await startTrip('D001');
    await upload(trip.id, session.auth, [pt()]).expect(200);
    await pool.query(`UPDATE trips SET started_at = now() - interval '5 hours' WHERE id = $1`, [trip.id]);
    expect(await tripsService.closeAbandoned(120)).toBe(0);
    const t = await request(app).get(`/trips/${trip.id}`).set(session.auth).expect(200);
    expect(t.body.status).toBe('active');
  });

  it('closes a trip that never sent a point once it is older than the limit, but not a new one', async () => {
    const old = await startTrip('D001');
    const fresh = await startTrip('D002');
    await pool.query(`UPDATE trips SET started_at = now() - interval '3 hours' WHERE id = $1`, [old.trip.id]);
    expect(await tripsService.closeAbandoned(120)).toBe(1);
    expect((await request(app).get(`/trips/${old.trip.id}`).set(old.session.auth)).body.status).toBe('completed');
    expect((await request(app).get(`/trips/${fresh.trip.id}`).set(fresh.session.auth)).body.status).toBe('active');
  });

  it('still accepts points the phone captured while offline after the auto-close', async () => {
    const { trip, session } = await startTrip('D001');
    await pool.query(`UPDATE trips SET started_at = now() - interval '4 hours' WHERE id = $1`, [trip.id]);
    expect(await tripsService.closeAbandoned(120)).toBe(1);
    const r = await upload(trip.id, session.auth, [pt({}, 60)]).expect(200); // recorded 60 s ago, during the trip
    expect(r.body.acks[0].status).toBe('accepted');
  });
});