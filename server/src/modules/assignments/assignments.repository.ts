import type { Queryable } from '../../shared/database/pool.js';

const SELECT = `SELECT a.id, a.driver_id, a.bus_id, a.route_id, a.valid_from, a.valid_until, a.status,
    b.registration_number, b.capacity, r.route_code, r.display_name AS route_name
  FROM driver_assignments a JOIN buses b ON b.id = a.bus_id JOIN routes r ON r.id = a.route_id`;
const CURRENT = `a.status = 'active' AND a.valid_from <= now() AND (a.valid_until IS NULL OR a.valid_until > now())
  AND b.status = 'active' AND r.status = 'active'`;

export const assignmentsRepository = {
  async findCurrentForDriver(db: Queryable, driverId: string) {
    const r = await db.query(`${SELECT} WHERE a.driver_id = $1 AND ${CURRENT} ORDER BY a.valid_from DESC LIMIT 1`, [driverId]);
    return r.rows[0];
  },
  /** Returns the assignment only when it is currently valid (used when starting trips). */
  async findCurrentById(db: Queryable, assignmentId: string) {
    const r = await db.query(`${SELECT} WHERE a.id = $1 AND ${CURRENT}`, [assignmentId]);
    return r.rows[0];
  },
  async findById(db: Queryable, assignmentId: string) {
    const r = await db.query(`${SELECT} WHERE a.id = $1`, [assignmentId]);
    return r.rows[0];
  },
};
