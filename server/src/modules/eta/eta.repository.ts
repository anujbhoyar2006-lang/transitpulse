import type { Queryable } from '../../shared/database/pool.js';
import type { EtaRow } from './eta.calc.js';

export const etaRepository = {
  async activeTripWithPosition(db: Queryable, tripId: string) {
    const r = await db.query(
      `SELECT t.id, t.route_id, t.status, p.gps_point_id::text, p.observed_at,
              ST_Y(p.location::geometry) AS lat, ST_X(p.location::geometry) AS lon
       FROM trips t JOIN latest_bus_positions p ON p.trip_id = t.id
       WHERE t.id = $1 AND t.status = 'active'`, [tripId]);
    return r.rows[0];
  },
  async routeStopsWithCoords(db: Queryable, routeId: string) {
    const r = await db.query(
      `SELECT rs.stop_sequence AS sequence, s.id AS stop_id, ST_Y(s.location::geometry) AS lat, ST_X(s.location::geometry) AS lon
       FROM route_stops rs JOIN stops s ON s.id = rs.stop_id
       WHERE rs.route_id = $1 AND s.location IS NOT NULL ORDER BY rs.stop_sequence`, [routeId]);
    return r.rows;
  },
  async hasRouteShape(db: Queryable, routeId: string) {
    return (await db.query('SELECT 1 FROM route_shapes WHERE route_id = $1', [routeId])).rowCount! > 0;
  },
  async recentSpeeds(db: Queryable, tripId: string) {
    const r = await db.query(
      `SELECT speed_mps FROM gps_points
       WHERE trip_id = $1 AND speed_mps IS NOT NULL AND (accuracy_m IS NULL OR accuracy_m <= 50)
       ORDER BY recorded_at DESC LIMIT 10`, [tripId]);
    return r.rows.map((x) => x.speed_mps as number);
  },
  async replaceEtas(db: Queryable, tripId: string, gpsPointId: string, rows: EtaRow[]) {
    await db.query('DELETE FROM bus_stop_etas WHERE trip_id = $1', [tripId]);
    if (!rows.length) return;
    await db.query(
      `INSERT INTO bus_stop_etas (trip_id, stop_sequence, stop_id, eta_at, distance_m, duration_s, source_gps_point_id, method, confidence)
       SELECT $1, sq, sid, now() + make_interval(secs => dur), dist, dur, $2::bigint, m, c
       FROM unnest($3::int[], $4::uuid[], $5::float8[], $6::float8[], $7::text[], $8::numeric[]) AS u(sq, sid, dist, dur, m, c)`,
      [tripId, gpsPointId, rows.map((r) => r.stopSequence), rows.map((r) => r.stopId), rows.map((r) => r.distanceM),
       rows.map((r) => r.durationS), rows.map((r) => r.method), rows.map((r) => r.confidence)]);
  },
  async tripStatus(db: Queryable, tripId: string) {
    const r = await db.query('SELECT status FROM trips WHERE id = $1', [tripId]);
    return r.rows[0]?.status as string | undefined;
  },
  async listEtas(db: Queryable, tripId: string) {
    const r = await db.query(
      `SELECT e.stop_sequence, e.stop_id, s.canonical_name AS stop_name, e.eta_at, e.distance_m, e.duration_s,
              e.calculated_at, e.method, e.confidence::float8 AS confidence, g.recorded_at AS source_observed_at
       FROM bus_stop_etas e JOIN stops s ON s.id = e.stop_id
       LEFT JOIN gps_points g ON g.id = e.source_gps_point_id
       WHERE e.trip_id = $1 ORDER BY e.stop_sequence`, [tripId]);
    return r.rows;
  },
};
