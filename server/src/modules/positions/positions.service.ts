import { env } from '../../config/env.js';
import { pool } from '../../shared/database/pool.js';
import { AppError } from '../../shared/errors/AppError.js';
import { positionsRepository as repo } from './positions.repository.js';

export type Freshness = 'live' | 'stale' | 'offline' | 'inactive';

/** An old position must never be presented as live. */
export function computeFreshness(observedAt: Date, tripStatus: string, now = Date.now()) {
  const ageSeconds = Math.max(0, Math.round((now - observedAt.getTime()) / 1000));
  let freshness: Freshness;
  if (tripStatus !== 'active') freshness = 'inactive';
  else if (ageSeconds <= env.POSITION_LIVE_SECONDS) freshness = 'live';
  else if (ageSeconds <= env.POSITION_STALE_SECONDS) freshness = 'stale';
  else freshness = 'offline';
  return { ageSeconds, freshness };
}

export const toPositionDto = (r: any) => ({
  busId: r.bus_id, registrationNumber: r.registration_number, tripId: r.trip_id,
  route: { id: r.route_id, code: r.route_code },
  tripStatus: r.trip_status,
  position: { lat: r.lat, lon: r.lon, speedMps: r.speed_mps, headingDeg: r.heading_deg },
  observedAt: r.observed_at, receivedAt: r.received_at,
  ...computeFreshness(new Date(r.observed_at), r.trip_status),
});

export const positionsService = {
  async getBusPosition(busId: string) {
    const r = await repo.findByBus(pool, busId);
    if (!r) {
      if (!(await repo.busExists(pool, busId))) throw AppError.notFound('Bus not found');
      throw AppError.notFound('No position reported yet for this bus');
    }
    return toPositionDto(r);
  },
  async getRouteVehicles(routeId: string) {
    if (!(await repo.routeExists(pool, routeId))) throw AppError.notFound('Route not found');
    return (await repo.findActiveByRoute(pool, routeId)).map(toPositionDto);
  },
};
