import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { io as client, type Socket } from 'socket.io-client';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { createGateway } from '../src/modules/realtime/realtime.gateway.js';
import { pool } from '../src/shared/database/pool.js';
import { pt, resetRuntimeData, startTrip, upload } from './helpers.js';

let server: http.Server, gateway: ReturnType<typeof createGateway>, url: string;
beforeAll(async () => {
  server = http.createServer(createApp());
  gateway = createGateway(server);
  await new Promise<void>((r) => server.listen(0, r));
  url = `http://localhost:${(server.address() as AddressInfo).port}`;
});
afterAll(async () => { await gateway.close(); await pool.end(); });
beforeEach(resetRuntimeData);

const emitAck = (s: Socket, ev: string, data: unknown) => new Promise<any>((res) => s.emit(ev, data, res));

describe('socket.io gateway', () => {
  it('pushes accepted positions to subscribed passengers, and gives a snapshot on (re)subscribe', async () => {
    const { session, trip } = await startTrip();
    const passenger = client(url, { transports: ['websocket'] });
    await new Promise<void>((r) => passenger.on('connect', () => r()));

    expect((await emitAck(passenger, 'subscribe', { nope: 1 })).ok).toBe(false);
    const sub = await emitAck(passenger, 'subscribe', { routeId: trip.routeId });
    expect(sub).toMatchObject({ ok: true, snapshot: [] });

    const got = new Promise<any>((r) => passenger.once('bus:position', r));
    await upload(trip.id, session.auth, [pt({ lat: 21.157, lon: 79.0801 })]).expect(200);
    const ev = await got;
    expect(ev).toMatchObject({ busId: trip.busId, freshness: 'live' });
    expect(ev.position.lat).toBeCloseTo(21.157, 5);

    const resub = await emitAck(passenger, 'subscribe', { routeId: trip.routeId });
    expect(resub.snapshot).toHaveLength(1);

    // an older offline point must not be pushed as a new position
    let extra = 0; passenger.on('bus:position', () => extra++);
    await upload(trip.id, session.auth, [pt({ lat: 21.2 }, 60)]).expect(200);
    await new Promise((r) => setTimeout(r, 200));
    expect(extra).toBe(0);
    passenger.close();
  });
});
