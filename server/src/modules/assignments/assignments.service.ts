import { pool } from '../../shared/database/pool.js';
import { AppError } from '../../shared/errors/AppError.js';
import { authRepository } from '../auth/auth.repository.js';
import { publicDriver } from '../auth/auth.service.js';
import { assignmentsRepository as repo } from './assignments.repository.js';

export const mapAssignment = (a: any) => ({
  id: a.id,
  validFrom: a.valid_from, validUntil: a.valid_until, status: a.status,
  bus: { id: a.bus_id, registrationNumber: a.registration_number, capacity: a.capacity },
  route: { id: a.route_id, code: a.route_code, name: a.route_name },
});

export const assignmentsService = {
  async me(driverId: string) {
    const d = await authRepository.findDriverById(pool, driverId);
    if (!d) throw AppError.unauthorized();
    return publicDriver(d);
  },
  /** Drivers only ever see their own assignment: the query is keyed on the authenticated driver id. */
  async current(driverId: string) {
    const a = await repo.findCurrentForDriver(pool, driverId);
    if (!a) throw AppError.notFound('No current assignment');
    const t = await pool.query(`SELECT id, started_at FROM trips WHERE driver_id = $1 AND status = 'active'`, [driverId]);
    return { ...mapAssignment(a), activeTrip: t.rows[0] ? { id: t.rows[0].id, startedAt: t.rows[0].started_at } : null };
  },
};
