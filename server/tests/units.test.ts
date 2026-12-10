import { describe, expect, it } from 'vitest';
import { calculateEtas } from '../src/modules/eta/eta.calc.js';
import { checkPoint, type ValidPoint } from '../src/modules/gps/gps.validation.js';

const base: ValidPoint = { clientEventId: 'x', recordedAt: new Date(), lat: 21, lon: 79 };
const trip = { status: 'active', startedAt: new Date(Date.now() - 600_000), endedAt: null };

describe('checkPoint', () => {
  it('accepts a normal point', () => expect(checkPoint(base, trip, new Date())).toBeNull());
  it('rejects points far before the trip started', () =>
    expect(checkPoint({ ...base, recordedAt: new Date(Date.now() - 3_600_000) }, trip, new Date())).toBe('before_trip_start'));
});

describe('calculateEtas', () => {
  const stops = [0, 1, 2, 3].map((i) => ({ sequence: i + 1, stopId: `s${i}`, lat: 21 + i * 0.01, lon: 79 }));
  it('skips stops the bus has already passed', () => {
    const rows = calculateEtas({ busLat: 21.0125, busLon: 79, ageSeconds: 5, recentSpeedsMps: [6], stops, hasRouteShape: false, liveSeconds: 45 });
    expect(rows.map((r) => r.stopSequence)).toEqual([3, 4].map((n) => n - 1).map((n) => n + 0).slice(0, 0).concat([2, 3, 4]).slice(1));
  });
  it('lowers confidence as the observation ages', () => {
    const fresh = calculateEtas({ busLat: 21, busLon: 79, ageSeconds: 5, recentSpeedsMps: [6], stops, hasRouteShape: true, liveSeconds: 45 });
    const old = calculateEtas({ busLat: 21, busLon: 79, ageSeconds: 500, recentSpeedsMps: [6], stops, hasRouteShape: true, liveSeconds: 45 });
    expect(old[0].confidence).toBeLessThan(fresh[0].confidence);
    expect(old[0].method).toBe('extrapolated');
    expect(fresh[0].method).toBe('live');
  });
});
