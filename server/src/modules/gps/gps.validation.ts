import { z } from 'zod';
import { env } from '../../config/env.js';

export const batchEnvelopeSchema = z.object({
  clientBatchId: z.string().uuid(),
  // Points are validated one at a time so a single bad point can never block the whole offline queue.
  points: z.array(z.unknown()).min(1).max(1000),
});

export const pointSchema = z.object({
  clientEventId: z.string().uuid(),
  recordedAt: z.string().datetime({ offset: true }).transform((s) => new Date(s)),
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
  accuracyM: z.number().min(0).max(100_000).nullish(),
  speedMps: z.number().min(0).max(100).nullish(),
  headingDeg: z.number().min(0).max(360).nullish().transform((h) => (h == null ? h : h === 360 ? 0 : h)),
  altitudeM: z.number().min(-1000).max(20_000).nullish(),
});
export type ValidPoint = z.infer<typeof pointSchema>;

export type RejectReason =
  | 'invalid_payload' | 'timestamp_in_future' | 'too_old' | 'before_trip_start'
  | 'accuracy_too_low' | 'recorded_after_trip_end' | 'trip_closed_grace_expired' | 'trip_cancelled';

export interface TripWindow { status: string; startedAt: Date; endedAt: Date | null }

/** Pure policy check for one parsed point. Returns the rejection reason or null if acceptable. */
export function checkPoint(p: ValidPoint, trip: TripWindow, now: Date): RejectReason | null {
  const t = p.recordedAt.getTime();
  if (trip.status === 'cancelled') return 'trip_cancelled';
  if (t > now.getTime() + env.GPS_MAX_FUTURE_SKEW_SECONDS * 1000) return 'timestamp_in_future';
  if (now.getTime() - t > env.GPS_MAX_EVENT_AGE_HOURS * 3_600_000) return 'too_old';
  if (t < trip.startedAt.getTime() - 60_000) return 'before_trip_start';
  if (p.accuracyM != null && p.accuracyM > env.GPS_MAX_ACCURACY_M) return 'accuracy_too_low';
  if (trip.status === 'completed' && trip.endedAt) {
    // Explicit late-upload policy: the trip is never silently reopened. Points captured during the trip are still
    // accepted into history for a grace window after completion; nothing recorded after the end is.
    if (now.getTime() > trip.endedAt.getTime() + env.GPS_LATE_UPLOAD_GRACE_MINUTES * 60_000) return 'trip_closed_grace_expired';
    if (t > trip.endedAt.getTime() + 5_000) return 'recorded_after_trip_end';
  }
  return null;
}

/** Slightly-ahead-of-server timestamps (within allowed skew) hint at a drifting device clock. */
export const isClockSuspect = (p: ValidPoint, now: Date) => p.recordedAt.getTime() > now.getTime() + 5_000;
