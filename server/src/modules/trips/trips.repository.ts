import type { Queryable } from '../../shared/database/pool.js';

export const tripsRepository = {
  async insert(db: Queryable, a: { assignmentId: string; driverId: string; busId: string; routeId: string; lat?: number; lon?: number }) {
    const r = await db.query(
      `INSERT INTO trips (assignment_id, driver_id, bus_id, route_id, start_location)
       VALUES ($1,$2,$3,$4, CASE WHEN $5::float8 IS NULL THEN NULL ELSE ST_SetSRID(ST_MakePoint($6,$5),4326)::geography END)
       RETURNING *, ST_Y(start_location::geometry) AS start_lat, ST_X(start_location::geometry) AS start_lon`,
      [a.assignmentId, a.driverId, a.busId, a.routeId, a.lat ?? null, a.lon ?? null]);
    return r.rows[0];
  },
  async findById(db: Queryable, id: string) {
    const r = await db.query(
      `SELECT t.*, ST_Y(start_location::geometry) AS start_lat, ST_X(start_location::geometry) AS start_lon,
              ST_Y(end_location::geometry) AS end_lat, ST_X(end_location::geometry) AS end_lon
       FROM trips t WHERE t.id = $1`, [id]);
    return r.rows[0];
  },
  async findByIdForUpdate(db: Queryable, id: string) {
    const r = await db.query('SELECT * FROM trips WHERE id = $1 FOR UPDATE', [id]);
    return r.rows[0];
  },
  async findActiveForDriver(db: Queryable, driverId: string) {
    const r = await db.query(`SELECT id, bus_id FROM trips WHERE driver_id = $1 AND status = 'active'`, [driverId]);
    return r.rows[0];
  },
  async complete(db: Queryable, id: string, lat?: number, lon?: number) {
    const r = await db.query(
      `UPDATE trips SET status='completed', ended_at = now(),
         end_location = CASE WHEN $2::float8 IS NULL THEN NULL ELSE ST_SetSRID(ST_MakePoint($3,$2),4326)::geography END
       WHERE id = $1 AND status = 'active'
       RETURNING *, ST_Y(end_location::geometry) AS end_lat, ST_X(end_location::geometry) AS end_lon`,
      [id, lat ?? null, lon ?? null]);
    return r.rows[0];
  },
    async closeAbandoned(db: Queryable, idleMinutes: number) {
    const r = await db.query(
      `UPDATE trips t SET status = 'completed', ended_at = now()
       WHERE t.status = 'active'
         AND COALESCE((SELECT max(g.received_at) FROM gps_points g WHERE g.trip_id = t.id), t.started_at)
             < now() - ($1::float8 * interval '1 minute')
       RETURNING t.id, t.bus_id, t.route_id`, [idleMinutes]);
    return r.rows as { id: string; bus_id: string; route_id: string }[];
  },
  async pointCount(db: Queryable, tripId: string) {
    const r = await db.query('SELECT count(*)::int AS n FROM gps_points WHERE trip_id = $1', [tripId]);
    return r.rows[0].n as number;
  },
};
