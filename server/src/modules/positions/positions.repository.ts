import type { Queryable } from '../../shared/database/pool.js';

const SELECT = `SELECT p.bus_id, p.trip_id, t.route_id, t.status AS trip_status, b.registration_number,
    ST_Y(p.location::geometry) AS lat, ST_X(p.location::geometry) AS lon,
    p.speed_mps, p.heading_deg, p.observed_at, p.received_at,
    r.route_code
  FROM latest_bus_positions p
  JOIN trips t ON t.id = p.trip_id
  JOIN buses b ON b.id = p.bus_id
  JOIN routes r ON r.id = t.route_id`;

export const positionsRepository = {
  async findByBus(db: Queryable, busId: string) {
    const r = await db.query(`${SELECT} WHERE p.bus_id = $1`, [busId]);
    return r.rows[0];
  },
  async findActiveByRoute(db: Queryable, routeId: string) {
    const r = await db.query(`${SELECT} WHERE t.route_id = $1 AND t.status = 'active' ORDER BY b.registration_number`, [routeId]);
    return r.rows;
  },
  async routeExists(db: Queryable, routeId: string) {
    return (await db.query('SELECT 1 FROM routes WHERE id = $1', [routeId])).rowCount! > 0;
  },
  async busExists(db: Queryable, busId: string) {
    return (await db.query('SELECT 1 FROM buses WHERE id = $1', [busId])).rowCount! > 0;
  },
};
