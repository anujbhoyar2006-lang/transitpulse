import { env } from '../../config/env.js';
import { withTransaction } from '../../shared/database/pool.js';
import { AppError } from '../../shared/errors/AppError.js';
import { logger } from '../../shared/logger/logger.js';
import { etaService } from '../eta/eta.service.js';
import { realtimeBus, type PositionEvent } from '../realtime/realtime.bus.js';
import { gpsRepository as repo } from './gps.repository.js';
import { checkPoint, isClockSuspect, pointSchema, type RejectReason, type ValidPoint } from './gps.validation.js';

export type AckStatus = 'accepted' | 'duplicate' | 'rejected';
export interface Ack { index: number; clientEventId: string | null; status: AckStatus; reason?: RejectReason }

/**
 * Client contract: every ack (accepted, duplicate AND rejected) is final, so the driver app may delete that event
 * from its local queue. Anything the server could not process results in an HTTP error instead (event stays queued).
 */
export const gpsService = {
  async ingest(driverId: string, tripId: string, clientBatchId: string, rawPoints: unknown[]) {
    if (rawPoints.length > env.GPS_MAX_BATCH_SIZE) {
      throw new AppError(413, 'BATCH_TOO_LARGE', `Maximum ${env.GPS_MAX_BATCH_SIZE} points per batch`);
    }
    const now = new Date();

    const outcome = await withTransaction(async (db) => {
      const trip = await repo.lockTripShared(db, tripId);
      if (!trip || trip.driver_id !== driverId) throw AppError.notFound('Trip not found'); // don't leak other drivers' trips

      const acks: Ack[] = new Array(rawPoints.length);
      const candidates: { index: number; point: ValidPoint & { clockSuspect: boolean } }[] = [];
      const seenInBatch = new Set<string>();
      const tripWindow = { status: trip.status as string, startedAt: trip.started_at as Date, endedAt: trip.ended_at as Date | null };

      rawPoints.forEach((raw, index) => {
        const parsed = pointSchema.safeParse(raw);
        if (!parsed.success) {
          const id = (raw as any)?.clientEventId;
          acks[index] = { index, clientEventId: typeof id === 'string' ? id : null, status: 'rejected', reason: 'invalid_payload' };
          return;
        }
        const p = parsed.data;
        if (seenInBatch.has(p.clientEventId)) { acks[index] = { index, clientEventId: p.clientEventId, status: 'duplicate' }; return; }
        seenInBatch.add(p.clientEventId);
        const reason = checkPoint(p, tripWindow, now);
        if (reason) { acks[index] = { index, clientEventId: p.clientEventId, status: 'rejected', reason }; return; }
        candidates.push({ index, point: { ...p, clockSuspect: isClockSuspect(p, now) } });
      });

      let latestEvent: PositionEvent | null = null;
      if (candidates.length) {
        const inserted = await repo.insertPoints(db, tripId, candidates.map((c) => c.point));
        const newIds = new Set(inserted.map((r) => r.client_event_id));
        for (const c of candidates) {
          acks[c.index] = { index: c.index, clientEventId: c.point.clientEventId, status: newIds.has(c.point.clientEventId) ? 'accepted' : 'duplicate' };
        }
        // Latest-position model only moves forward in time, and only while the trip is live.
        if (trip.status === 'active' && inserted.length) {
          const newest = inserted.reduce((a, b) => (b.recorded_at > a.recorded_at ? b : a));
          const changed = await repo.upsertLatestIfNewer(db, trip.bus_id, tripId, newest.id);
          if (changed) {
            latestEvent = {
              busId: trip.bus_id, tripId, routeId: trip.route_id, lat: newest.lat, lon: newest.lon,
              speedMps: newest.speed_mps, headingDeg: newest.heading_deg,
              observedAt: newest.recorded_at.toISOString(), receivedAt: newest.received_at.toISOString(),
            };
          }
        }
      }

      const summary = {
        accepted: acks.filter((a) => a.status === 'accepted').length,
        duplicate: acks.filter((a) => a.status === 'duplicate').length,
        rejected: acks.filter((a) => a.status === 'rejected').length,
      };
      await repo.recordBatch(db, tripId, clientBatchId, summary);
      return { acks, summary, tripStatus: trip.status as string, latestEvent };
    });

    // Side effects strictly AFTER commit: never publish something that could still roll back.
    if (outcome.latestEvent) {
      realtimeBus.emitPosition(outcome.latestEvent);
      etaService.recompute(tripId).catch((err) => logger.warn({ err, tripId }, 'eta recompute failed'));
    }
    if (outcome.summary.rejected) logger.info({ tripId, rejected: outcome.summary.rejected }, 'gps batch had rejected points');

    return { batchId: clientBatchId, tripId, tripStatus: outcome.tripStatus, summary: outcome.summary, acks: outcome.acks, serverTime: now.toISOString() };
  },
};
