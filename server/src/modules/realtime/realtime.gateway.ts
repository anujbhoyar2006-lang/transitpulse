import type { Server as HttpServer } from 'node:http';
import { Server } from 'socket.io';
import { z } from 'zod';
import { corsOrigins } from '../../config/env.js';
import { pool } from '../../shared/database/pool.js';
import { logger } from '../../shared/logger/logger.js';
import { positionsRepository } from '../positions/positions.repository.js';
import { toPositionDto, computeFreshness } from '../positions/positions.service.js';
import { realtimeBus, type PositionEvent, type TripEndedEvent } from './realtime.bus.js';

const subscribeSchema = z.object({ routeId: z.string().uuid().optional(), busId: z.string().uuid().optional() })
  .refine((v) => v.routeId || v.busId, 'routeId or busId required');
const MAX_ROOMS_PER_SOCKET = 20;

/**
 * Passenger channel. Reads are public (passenger accounts are unconfirmed in the plan), so there is nothing
 * to authorize beyond validation + per-socket room limits. Drivers never use sockets; they upload via REST.
 * Payloads contain no driver personal data.
 */
export function createGateway(httpServer: HttpServer) {
  const io = new Server(httpServer, { cors: { origin: corsOrigins }, maxHttpBufferSize: 10_000 });

  io.on('connection', (socket) => {
    socket.on('subscribe', async (raw: unknown, ack?: (r: unknown) => void) => {
      const parsed = subscribeSchema.safeParse(raw);
      if (!parsed.success) return ack?.({ ok: false, error: 'INVALID_SUBSCRIPTION' });
      const { routeId, busId } = parsed.data;
      const rooms = [...socket.rooms].filter((r) => r !== socket.id);
      const wanted = [routeId && `route:${routeId}`, busId && `bus:${busId}`].filter(Boolean) as string[];
      if (rooms.length + wanted.length > MAX_ROOMS_PER_SOCKET) return ack?.({ ok: false, error: 'TOO_MANY_SUBSCRIPTIONS' });
      try {
        await socket.join(wanted);
        // Reconnect-safe: always send the latest snapshot so the client never waits for the next GPS tick.
        const rows = routeId
          ? await positionsRepository.findActiveByRoute(pool, routeId)
          : [await positionsRepository.findByBus(pool, busId!)].filter(Boolean);
        ack?.({ ok: true, snapshot: rows.map(toPositionDto), serverTime: new Date().toISOString() });
      } catch (err) {
        logger.error({ err }, 'subscribe failed');
        ack?.({ ok: false, error: 'INTERNAL' });
      }
    });
    socket.on('unsubscribe', (raw: unknown) => {
      const p = subscribeSchema.safeParse(raw);
      if (p.success) { if (p.data.routeId) socket.leave(`route:${p.data.routeId}`); if (p.data.busId) socket.leave(`bus:${p.data.busId}`); }
    });
  });

  const onPosition = (e: PositionEvent) => {
    const payload = {
      busId: e.busId, tripId: e.tripId, routeId: e.routeId,
      position: { lat: e.lat, lon: e.lon, speedMps: e.speedMps, headingDeg: e.headingDeg },
      observedAt: e.observedAt, receivedAt: e.receivedAt,
      ...computeFreshness(new Date(e.observedAt), 'active'),
    };
    io.to(`route:${e.routeId}`).to(`bus:${e.busId}`).emit('bus:position', payload);
  };
  const onTripEnded = (e: TripEndedEvent) => {
    io.to(`route:${e.routeId}`).to(`bus:${e.busId}`).emit('bus:trip-ended', e);
  };
  realtimeBus.on('position', onPosition);
  realtimeBus.on('trip-ended', onTripEnded);

  return { io, close: async () => { realtimeBus.off('position', onPosition); realtimeBus.off('trip-ended', onTripEnded); await io.close(); } };
}
