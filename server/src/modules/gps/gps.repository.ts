import type { Queryable } from '../../shared/database/pool.js';
import type { ValidPoint } from './gps.validation.js';

export interface InsertedPoint {
  id: string; client_event_id: string; recorded_at: Date; received_at: Date;
  lat: number; lon: number; speed_mps: number | null; heading_deg: number | null;
}

export const gpsRepository = {
  /** FOR SHARE: a concurrent trip completion (FOR UPDATE) waits, so the state we validate against is stable. */
  async lockTripShared(db: Queryable, tripId: string) {
    const r = await db.query('SELECT * FROM trips WHERE id = $1 FOR SHARE', [tripId]);
    return r.rows[0];
  },

  /** Idempotent bulk insert. Only genuinely new rows are returned; conflicts on (trip_id, client_event_id) are skipped. */
  async insertPoints(db: Queryable, tripId: string, points: (ValidPoint & { clockSuspect: boolean })[]): Promise<InsertedPoint[]> {
    const r = await db.query<InsertedPoint>(
      `INSERT INTO gps_points (trip_id, client_event_id, recorded_at, location, accuracy_m, speed_mps, heading_deg, altitude_m, clock_suspect)
       SELECT $1, e, ts, ST_SetSRID(ST_MakePoint(lon, lat), 4326)::geography, acc, spd, hdg, alt, sus
       FROM unnest($2::uuid[], $3::timestamptz[], $4::float8[], $5::float8[], $6::float8[], $7::float8[], $8::float8[], $9::float8[], $10::bool[])
            AS u(e, ts, lon, lat, acc, spd, hdg, alt, sus)
       ON CONFLICT (trip_id, client_event_id) DO NOTHING
       RETURNING id::text, client_event_id, recorded_at, received_at,
                 ST_Y(location::geometry) AS lat, ST_X(location::geometry) AS lon, speed_mps, heading_deg`,
      [
        tripId,
        points.map((p) => p.clientEventId), points.map((p) => p.recordedAt),
        points.map((p) => p.lon), points.map((p) => p.lat),
        points.map((p) => p.accuracyM ?? null), points.map((p) => p.speedMps ?? null),
        points.map((p) => p.headingDeg ?? null), points.map((p) => p.altitudeM ?? null),
        points.map((p) => p.clockSuspect),
      ]);
    return r.rows;
  },

  /**
   * Update the latest-position read model only if the observation is newer than the stored one
   * (or the stored one belongs to an older trip). Returns true when the row actually changed.
   */
  async upsertLatestIfNewer(db: Queryable, busId: string, tripId: string, gpsPointId: string): Promise<boolean> {
    const r = await db.query(
      `INSERT INTO latest_bus_positions (bus_id, trip_id, gps_point_id, observed_at, received_at, location, speed_mps, heading_deg)
       SELECT $1, g.trip_id, g.id, g.recorded_at, g.received_at, g.location, g.speed_mps, g.heading_deg
       FROM gps_points g WHERE g.id = $3::bigint AND g.trip_id = $2
       ON CONFLICT (bus_id) DO UPDATE SET
         trip_id = EXCLUDED.trip_id, gps_point_id = EXCLUDED.gps_point_id, observed_at = EXCLUDED.observed_at,
         received_at = EXCLUDED.received_at, location = EXCLUDED.location, speed_mps = EXCLUDED.speed_mps,
         heading_deg = EXCLUDED.heading_deg, updated_at = now()
       WHERE latest_bus_positions.trip_id <> EXCLUDED.trip_id
          OR EXCLUDED.observed_at > latest_bus_positions.observed_at
       RETURNING bus_id`, [busId, tripId, gpsPointId]);
    return r.rowCount! > 0;
  },

  async recordBatch(db: Queryable, tripId: string, clientBatchId: string, c: { accepted: number; duplicate: number; rejected: number }) {
    await db.query(
      `INSERT INTO gps_sync_batches (trip_id, client_batch_id, accepted_count, duplicate_count, rejected_count)
       VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (trip_id, client_batch_id) DO UPDATE SET
         attempts = gps_sync_batches.attempts + 1, last_received_at = now(),
         accepted_count = gps_sync_batches.accepted_count + EXCLUDED.accepted_count,
         duplicate_count = gps_sync_batches.duplicate_count + EXCLUDED.duplicate_count,
         rejected_count = gps_sync_batches.rejected_count + EXCLUDED.rejected_count`,
      [tripId, clientBatchId, c.accepted, c.duplicate, c.rejected]);
  },
};
