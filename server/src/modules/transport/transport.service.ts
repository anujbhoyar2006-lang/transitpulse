import { pool } from '../../shared/database/pool.js';
import { AppError } from '../../shared/errors/AppError.js';
import { transportRepository as repo } from './transport.repository.js';

const mapRoute = (r: any) => ({
  id: r.id, code: r.route_code, name: r.display_name, status: r.status, stopCount: r.stop_count,
  origin: { id: r.origin_id, name: r.origin_name }, destination: { id: r.dest_id, name: r.dest_name },
});
const mapStop = (s: any) => ({
  id: s.stop_id, name: s.name, lat: s.lat, lon: s.lon, coordinateStatus: s.coordinate_status,
});

export const transportService = {
  async listRoutes(q?: string) { return (await repo.listRoutes(pool, q)).map(mapRoute); },

  async getRoute(id: string) {
    const r = await repo.getRoute(pool, id);
    if (!r) throw AppError.notFound('Route not found');
    return mapRoute(r);
  },

  async getRouteStops(routeId: string) {
    if (!(await repo.getRoute(pool, routeId))) throw AppError.notFound('Route not found');
    const rows = await repo.getRouteStops(pool, routeId);
    return rows.map((s) => ({ sequence: s.stop_sequence, ...mapStop(s), distanceFromOriginM: s.distance_from_origin_m, plannedOffsetMinutes: s.planned_offset_minutes }));
  },

  async nearbyStops(lat: number, lon: number, radius: number, limit: number) {
    const rows = await repo.nearbyStops(pool, lat, lon, radius, limit);
    return rows.map((s) => ({ ...mapStop(s), distanceM: Math.round(s.distance_m) }));
  },

  async searchStops(q: string, limit: number) { return (await repo.searchStops(pool, q, limit)).map(mapStop); },

  async routesForStop(stopId: string) {
    if (!(await repo.stopExists(pool, stopId))) throw AppError.notFound('Stop not found');
    return (await repo.routesForStop(pool, stopId)).map((r) => ({ id: r.id, code: r.route_code, name: r.display_name, stopSequence: r.stop_sequence }));
  },
};
