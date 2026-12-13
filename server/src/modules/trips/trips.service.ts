import { env } from '../../config/env.js';
import { pool, withTransaction } from '../../shared/database/pool.js';
import { AppError } from '../../shared/errors/AppError.js';
import { assignmentsRepository } from '../assignments/assignments.repository.js';
import { authRepository } from '../auth/auth.repository.js';
import { realtimeBus } from '../realtime/realtime.bus.js';
import { tripsRepository as repo } from './trips.repository.js';

const mapTrip = (t: any) => ({
  id: t.id, assignmentId: t.assignment_id, busId: t.bus_id, routeId: t.route_id,
  status: t.status, startedAt: t.started_at, endedAt: t.ended_at,
  startLocation: t.start_lat != null ? { lat: t.start_lat, lon: t.start_lon } : null,
  endLocation: t.end_lat != null ? { lat: t.end_lat, lon: t.end_lon } : null,
});

interface Loc { lat: number; lon: number }

async function loadOwnedTrip(tripId: string, driverId: string) {
  const t = await repo.findById(pool, tripId);
  // 404 (not 403) for other drivers' trips: don't reveal that the id exists.
  if (!t || t.driver_id !== driverId) throw AppError.notFound('Trip not found');
  return t;
}

export const tripsService = {
  async start(driverId: string, input: { assignmentId?: string; location?: Loc }) {
    const driver = await authRepository.findDriverById(pool, driverId);
    if (!driver || driver.status !== 'active') throw AppError.forbidden('Driver account is not active');

    const assignment = input.assignmentId
      ? await assignmentsRepository.findCurrentById(pool, input.assignmentId)
      : await assignmentsRepository.findCurrentForDriver(pool, driverId);
    if (!assignment || assignment.driver_id !== driverId) {
      // same response whether it doesn't exist, is expired, or belongs to someone else
      throw input.assignmentId ? AppError.forbidden('Assignment is not valid for this driver') : AppError.notFound('No current assignment');
    }

    try {
      const trip = await repo.insert(pool, {
        assignmentId: assignment.id, driverId, busId: assignment.bus_id, routeId: assignment.route_id,
        lat: input.location?.lat, lon: input.location?.lon,
      });
      return mapTrip(trip);
    } catch (err: any) {
      if (err.code === '23505') { // trips_one_active_per_bus / per_driver
        const existing = await repo.findActiveForDriver(pool, driverId);
        throw AppError.conflict('TRIP_ALREADY_ACTIVE',
          existing ? 'You already have an active trip' : 'This bus already has an active trip',
          existing ? { tripId: existing.id } : undefined);
      }
      throw err;
    }
  },

  async get(driverId: string, tripId: string) {
    const t = await loadOwnedTrip(tripId, driverId);
    return { ...mapTrip(t), gpsPointCount: await repo.pointCount(pool, tripId) };
  },

  async complete(driverId: string, tripId: string, location?: Loc) {
    const result = await withTransaction(async (db) => {
      const t = await repo.findByIdForUpdate(db, tripId);
      if (!t || t.driver_id !== driverId) throw AppError.notFound('Trip not found');
      if (t.status !== 'active') throw AppError.conflict('TRIP_NOT_ACTIVE', `Trip is already ${t.status}`);
      const done = await repo.complete(db, tripId, location?.lat, location?.lon);
      return done;
    });
    realtimeBus.emitTripEnded({ tripId, busId: result.bus_id, routeId: result.route_id });
    return mapTrip(result);
  },

    async closeAbandoned(idleMinutes: number = env.TRIP_AUTO_CLOSE_MINUTES) {
    const closed = await repo.closeAbandoned(pool, idleMinutes);
    for (const t of closed) realtimeBus.emitTripEnded({ tripId: t.id, busId: t.bus_id, routeId: t.route_id });
    return closed.length;
  },

};
