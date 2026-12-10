import type { Queryable } from '../../shared/database/pool.js';

const STOP_COLS = `s.id AS stop_id, s.canonical_name AS name,
  ST_Y(s.location::geometry) AS lat, ST_X(s.location::geometry) AS lon, s.coordinate_status`;

export const transportRepository = {
  async listRoutes(db: Queryable, q?: string) {
    const r = await db.query(
      `SELECT r.id, r.route_code, r.display_name, r.status,
              o.id AS origin_id, o.canonical_name AS origin_name,
              d.id AS dest_id, d.canonical_name AS dest_name,
              (SELECT count(*)::int FROM route_stops rs WHERE rs.route_id = r.id) AS stop_count
       FROM routes r
       JOIN stops o ON o.id = r.origin_stop_id
       JOIN stops d ON d.id = r.destination_stop_id
       WHERE r.status = 'active'
         AND ($1::text IS NULL OR r.route_code ILIKE '%'||$1||'%' OR r.display_name ILIKE '%'||$1||'%'
              OR EXISTS (SELECT 1 FROM route_stops rs JOIN stops s ON s.id = rs.stop_id
                         WHERE rs.route_id = r.id AND s.canonical_name ILIKE '%'||$1||'%'))
       ORDER BY length(r.route_code), r.route_code`, [q ?? null]);
    return r.rows;
  },

  async getRoute(db: Queryable, routeId: string) {
    const r = await db.query(
      `SELECT r.id, r.route_code, r.display_name, r.status,
              o.id AS origin_id, o.canonical_name AS origin_name,
              d.id AS dest_id, d.canonical_name AS dest_name,
              (SELECT count(*)::int FROM route_stops rs WHERE rs.route_id = r.id) AS stop_count
       FROM routes r JOIN stops o ON o.id = r.origin_stop_id JOIN stops d ON d.id = r.destination_stop_id
       WHERE r.id = $1`, [routeId]);
    return r.rows[0];
  },

  async getRouteStops(db: Queryable, routeId: string) {
    const r = await db.query(
      `SELECT rs.stop_sequence, rs.distance_from_origin_m, rs.planned_offset_minutes, ${STOP_COLS}
       FROM route_stops rs JOIN stops s ON s.id = rs.stop_id
       WHERE rs.route_id = $1 ORDER BY rs.stop_sequence`, [routeId]);
    return r.rows;
  },

  async nearbyStops(db: Queryable, lat: number, lon: number, radiusM: number, limit: number) {
    const r = await db.query(
      `SELECT ${STOP_COLS},
              ST_Distance(s.location, ST_SetSRID(ST_MakePoint($2,$1),4326)::geography) AS distance_m
       FROM stops s
       WHERE s.status = 'active' AND s.location IS NOT NULL
         AND ST_DWithin(s.location, ST_SetSRID(ST_MakePoint($2,$1),4326)::geography, $3)
       ORDER BY distance_m LIMIT $4`, [lat, lon, radiusM, limit]);
    return r.rows;
  },

  async searchStops(db: Queryable, q: string, limit: number) {
    const r = await db.query(
      `SELECT ${STOP_COLS} FROM stops s
       WHERE s.status = 'active' AND s.canonical_name ILIKE '%'||$1||'%'
       ORDER BY s.canonical_name LIMIT $2`, [q, limit]);
    return r.rows;
  },

  async stopExists(db: Queryable, stopId: string) {
    const r = await db.query('SELECT 1 FROM stops WHERE id = $1', [stopId]);
    return r.rowCount! > 0;
  },

  async routesForStop(db: Queryable, stopId: string) {
    const r = await db.query(
      `SELECT r.id, r.route_code, r.display_name, rs.stop_sequence
       FROM route_stops rs JOIN routes r ON r.id = rs.route_id
       WHERE rs.stop_id = $1 AND r.status = 'active'
       ORDER BY length(r.route_code), r.route_code, rs.stop_sequence`, [stopId]);
    return r.rows;
  },
};
