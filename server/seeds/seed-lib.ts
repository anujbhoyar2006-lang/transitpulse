import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type pg from 'pg';
import { hashPassword } from '../src/modules/auth/auth.service.js';
import { haversineM } from '../src/shared/geo.js';

interface RawStop { seq: number; name: string; lat: number | null; lon: number | null; osmMatch: string | null; distFromStartKm?: number | null }
const dataFile = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'data/routes.json');

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();

/** Same physical place, different spelling (identical coordinates in the source sheet). */
const ALIASES: Record<string, string> = { 'liberty chowk': 'liberty square' };

/** Same name but known to be DIFFERENT physical stops: kept separate per route until verified. */
const SEPARATE_PER_ROUTE = new Set(['rajiv nagar']);

/** Geocoder matches that are implausible against the route geometry: imported WITHOUT a location, flagged for review. */
const SUSPECT_COORDS: Record<string, string> = {
  'R1|moti mahal': 'Geocoder returned a generic city-level point, 1.7-2.3 km from both neighbouring stops',
  'R4|parsodi': 'Geocoded point is ~9 km off the corridor between Khapri Phata and Empress Place',
  'R5|mahindra colony': 'Geocoded point is ~14 km east of the Hingna corridor',
  'R5|rajiv nagar': 'Geocoded point duplicates the R4 Somalwada stop, ~8 km from its Hingna Road neighbours',
};

export interface SeedReport { routes: number; stops: number; routeStops: number; withCoords: number; warnings: string[] }

export async function seedReference(db: pg.Pool | pg.PoolClient, source = dataFile): Promise<SeedReport> {
  const data: Record<string, RawStop[]> = JSON.parse(fs.readFileSync(source, 'utf8'));
  const warnings: string[] = [];
  const stopIds = new Map<string, string>();        // identity key -> stop id
  const stopCoords = new Map<string, [number, number]>();
  let routeStopsCount = 0;

  for (const [code, stops] of Object.entries(data)) {
       const resolved: { seq: number; stopId: string; distM: number | null }[] = [];
    for (const s of stops.sort((a, b) => a.seq - b.seq)) {
      let key = ALIASES[norm(s.name)] ?? norm(s.name);
      const suspect = SUSPECT_COORDS[`${code}|${norm(s.name)}`];
      let lat = suspect ? null : s.lat, lon = suspect ? null : s.lon;
      let canonical = s.name;

      if (SEPARATE_PER_ROUTE.has(key)) { key = `${key}|${code}`; canonical = `${s.name} (${code})`; }
      else if (stopIds.has(key) && lat != null && lon != null && stopCoords.has(key)) {
        const [pl, po] = stopCoords.get(key)!;
        if (haversineM(pl, po, lat, lon) > 500) {
          warnings.push(`"${s.name}" on ${code} is >500 m from same-named stop elsewhere; kept as a separate stop`);
          key = `${key}|${code}`; canonical = `${s.name} (${code})`;
        }
      }

      let id = stopIds.get(key);
      if (!id) {
        const status = suspect ? 'needs_review' : lat != null ? 'unverified' : 'missing';
        const r = await db.query(
          `INSERT INTO stops (canonical_name, location, coordinate_status)
           VALUES ($1, CASE WHEN $2::float8 IS NULL THEN NULL ELSE ST_SetSRID(ST_MakePoint($3,$2),4326)::geography END, $4)
           ON CONFLICT DO NOTHING RETURNING id`, [canonical, lat, lon, status]);
        id = r.rows[0]?.id;
        if (!id) { // re-run: stop already present
          id = (await db.query('SELECT id FROM stops WHERE canonical_name = $1 ORDER BY created_at LIMIT 1', [canonical])).rows[0].id;
          await db.query(
            `UPDATE stops SET location = CASE WHEN $2::float8 IS NULL THEN location ELSE ST_SetSRID(ST_MakePoint($3,$2),4326)::geography END,
               coordinate_status = CASE WHEN coordinate_status = 'verified' THEN 'verified' ELSE $4 END, updated_at = now() WHERE id = $1`,
            [id, lat, lon, status]);
        }
        stopIds.set(key, id!);
        if (lat != null && lon != null) stopCoords.set(key, [lat, lon]);
        if (suspect) warnings.push(`${code} "${s.name}": coordinates withheld — ${suspect}`);
      }
      await db.query(
        `INSERT INTO stop_name_variants (stop_id, source_name, source, verification_status)
         VALUES ($1,$2,$3,'unverified') ON CONFLICT DO NOTHING`, [id, s.name, `routes.xlsx ${code}${s.osmMatch ? ' (OSM geocoded)' : ''}`]);
           resolved.push({ seq: s.seq, stopId: id!, distM: s.distFromStartKm == null ? null : Math.round(s.distFromStartKm * 1000) });
    }

    // Sequence sanity: must be exactly 1..n
    if (resolved.some((r, i) => r.seq !== i + 1)) throw new Error(`${code}: stop sequence is not contiguous from 1`);

    const first = stops[0], last = stops[stops.length - 1];
    const originId = resolved[0].stopId, destId = resolved[resolved.length - 1].stopId;
    const routeNo = code.slice(1);
    const rr = await db.query(
      `INSERT INTO routes (route_code, display_name, origin_stop_id, destination_stop_id)
       VALUES ($1,$2,$3,$4)
       ON CONFLICT (route_code) DO UPDATE SET display_name = EXCLUDED.display_name, origin_stop_id = EXCLUDED.origin_stop_id,
         destination_stop_id = EXCLUDED.destination_stop_id, updated_at = now()
       RETURNING id`, [code, `Route ${routeNo}: ${first.name} → ${last.name}`, originId, destId]);
    const routeId = rr.rows[0].id;
    await db.query('DELETE FROM route_stops WHERE route_id = $1', [routeId]);
        // distance_from_origin_m comes from the final sheet's cumulative column (SCOPE s31): approximate, not road-verified.
    await db.query(
      `INSERT INTO route_stops (route_id, stop_sequence, stop_id, distance_from_origin_m)
       SELECT $1, sq, sid, dm FROM unnest($2::int[], $3::uuid[], $4::int[]) AS u(sq, sid, dm)`,
      [routeId, resolved.map((r) => r.seq), resolved.map((r) => r.stopId), resolved.map((r) => r.distM)]);
    routeStopsCount += resolved.length;

    // Integrity: route endpoints must equal first/last route_stops rows.
    const chk = await db.query(
      `SELECT (SELECT stop_id FROM route_stops WHERE route_id=$1 ORDER BY stop_sequence ASC LIMIT 1) = origin_stop_id
          AND (SELECT stop_id FROM route_stops WHERE route_id=$1 ORDER BY stop_sequence DESC LIMIT 1) = destination_stop_id AS ok
       FROM routes WHERE id = $1`, [routeId]);
    if (!chk.rows[0].ok) throw new Error(`${code}: endpoints do not match first/last route_stops`);
  }

  const counts = await db.query(`SELECT (SELECT count(*)::int FROM routes) r, (SELECT count(*)::int FROM stops) s,
    (SELECT count(*)::int FROM stops WHERE location IS NOT NULL) c`);
  warnings.push('Routes 3 and 6 are not seeded: their ordered stop lists were not supplied.');
  return { routes: counts.rows[0].r, stops: counts.rows[0].s, routeStops: routeStopsCount, withCoords: counts.rows[0].c, warnings };
}

export async function seedDemo(db: pg.Pool | pg.PoolClient, password: string) {
  const hash = await hashPassword(password);
  const routes = (await db.query(`SELECT id, route_code FROM routes ORDER BY route_code`)).rows;
  const out: { employeeCode: string; bus: string; route: string }[] = [];
  let n = 1;
  for (const r of routes) {
    const code = `D${String(n).padStart(3, '0')}`, reg = `DEMO-BUS-${String(n).padStart(2, '0')}`;
    const d = await db.query(
      `INSERT INTO drivers (employee_code, full_name, password_hash) VALUES ($1,$2,$3)
       ON CONFLICT (employee_code) DO UPDATE SET password_hash = EXCLUDED.password_hash RETURNING id`, [code, `Demo Driver ${n}`, hash]);
    const b = await db.query(
      `INSERT INTO buses (registration_number, capacity) VALUES ($1, 40)
       ON CONFLICT (registration_number) DO UPDATE SET status = 'active' RETURNING id`, [reg]);
    await db.query(
      `INSERT INTO driver_assignments (driver_id, bus_id, route_id, valid_from)
       SELECT $1,$2,$3, now() - interval '1 day'
       WHERE NOT EXISTS (SELECT 1 FROM driver_assignments WHERE driver_id=$1 AND bus_id=$2 AND route_id=$3 AND status='active')`,
      [d.rows[0].id, b.rows[0].id, r.id]);
    out.push({ employeeCode: code, bus: reg, route: r.route_code });
    n++;
  }
  return out;
}
