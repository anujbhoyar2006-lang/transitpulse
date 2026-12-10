import { env } from '../../config/env.js';
import { pool, withTransaction } from '../../shared/database/pool.js';
import { AppError } from '../../shared/errors/AppError.js';
import { computeFreshness } from '../positions/positions.service.js';
import { calculateEtas } from './eta.calc.js';
import { etaRepository as repo } from './eta.repository.js';

export const etaService = {
  /** Derived prediction: recomputed from the latest accepted position; never authoritative, always timestamped. */
  async recompute(tripId: string) {
    const t = await repo.activeTripWithPosition(pool, tripId);
    if (!t) return;
    const [stops, speeds, hasShape] = await Promise.all([
      repo.routeStopsWithCoords(pool, t.route_id), repo.recentSpeeds(pool, tripId), repo.hasRouteShape(pool, t.route_id),
    ]);
    const ageSeconds = Math.max(0, (Date.now() - new Date(t.observed_at).getTime()) / 1000);
    const rows = calculateEtas({
      busLat: t.lat, busLon: t.lon, ageSeconds, recentSpeedsMps: speeds,
      stops: stops.map((s) => ({ sequence: s.sequence, stopId: s.stop_id, lat: s.lat, lon: s.lon })),
      hasRouteShape: hasShape, liveSeconds: env.POSITION_LIVE_SECONDS,
    });
    await withTransaction((db) => repo.replaceEtas(db, tripId, t.gps_point_id, rows));
  },

  async getTripEtas(tripId: string) {
    const status = await repo.tripStatus(pool, tripId);
    if (!status) throw AppError.notFound('Trip not found');
    const rows = status === 'active' ? await repo.listEtas(pool, tripId) : [];
    return {
      tripId, tripStatus: status,
      note: 'ETAs are predictions, not timetable guarantees. Stops without verified coordinates have no ETA yet.',
      etas: rows.map((r) => ({
        stopSequence: r.stop_sequence, stopId: r.stop_id, stopName: r.stop_name,
        etaAt: r.eta_at, distanceM: Math.round(r.distance_m), durationS: Math.round(r.duration_s),
        calculatedAt: r.calculated_at, sourceObservedAt: r.source_observed_at,
        method: r.method, confidence: r.confidence,
        ...(r.source_observed_at ? computeFreshness(new Date(r.source_observed_at), 'active') : {}),
      })),
    };
  },
};
