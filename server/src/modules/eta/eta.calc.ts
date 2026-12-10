import { haversineM } from '../../shared/geo.js';

export interface EtaStop { sequence: number; stopId: string; lat: number; lon: number }
export interface EtaInput {
  busLat: number; busLon: number; ageSeconds: number;
  recentSpeedsMps: number[]; stops: EtaStop[]; // stops WITH coordinates, ordered by sequence
  hasRouteShape: boolean; liveSeconds: number;
}
export interface EtaRow { stopSequence: number; stopId: string; distanceM: number; durationS: number; method: 'live' | 'extrapolated' | 'fallback'; confidence: number }

export const DETOUR_FACTOR = 1.3;     // straight-line -> road distance until verified route_shapes exist
export const FALLBACK_SPEED_MPS = 5.5; // ~20 km/h urban bus
const MIN_SPEED = 3, MAX_SPEED = 17;   // clamp noisy GPS speed (~11-60 km/h)

/**
 * Pure ETA calculation. Progress along the route is a heuristic (nearest known stop, then "has the bus already
 * passed it?") because verified route geometry is not available yet; replace with ST_LineLocatePoint on route_shapes.
 */
export function calculateEtas(i: EtaInput): EtaRow[] {
  if (!i.stops.length) return [];
  const d = i.stops.map((s) => haversineM(i.busLat, i.busLon, s.lat, s.lon));
  const nearest = d.indexOf(Math.min(...d));
  let start = nearest;
  const next = i.stops[nearest + 1];
  if (next) {
    // Bus is closer to the following stop than the nearest stop is to it => nearest stop has been passed.
    const gap = haversineM(i.stops[nearest].lat, i.stops[nearest].lon, next.lat, next.lon);
    if (d[nearest + 1] < gap && d[nearest] > 40) start = nearest + 1;
  }
  const speeds = i.recentSpeedsMps.filter((s) => s > 0.5);
  const avg = speeds.length ? speeds.reduce((a, b) => a + b, 0) / speeds.length : null;
  const speed = Math.min(MAX_SPEED, Math.max(MIN_SPEED, avg ?? FALLBACK_SPEED_MPS));

  const fresh = i.ageSeconds <= i.liveSeconds;
  const method: EtaRow['method'] = !fresh ? 'extrapolated' : avg != null && i.hasRouteShape ? 'live' : 'fallback';
  const base = method === 'live' ? 0.8 : method === 'fallback' ? 0.5 : 0.3;
  const ageFactor = 1 - Math.min(i.ageSeconds, 600) / 600 * 0.6;

  const rows: EtaRow[] = [];
  let cumulative = 0, prevLat = i.busLat, prevLon = i.busLon;
  for (let k = start; k < i.stops.length; k++) {
    const s = i.stops[k];
    cumulative += haversineM(prevLat, prevLon, s.lat, s.lon) * DETOUR_FACTOR;
    prevLat = s.lat; prevLon = s.lon;
    const hops = k - start;
    const confidence = Math.max(0.05, Math.min(0.95, base * ageFactor / (1 + hops * 0.05)));
    rows.push({
      stopSequence: s.sequence, stopId: s.stopId, distanceM: Math.round(cumulative),
      // A bus that is stale is extrapolated: its time-to-stop is still distance/speed, shown with lower confidence.
      durationS: Math.round(cumulative / speed), method, confidence: Math.round(confidence * 100) / 100,
    });
  }
  return rows;
}
