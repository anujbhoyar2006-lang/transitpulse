// import request from 'supertest';
// import { describe, expect, it, afterAll } from 'vitest';
// import { app } from './helpers.js';
// import { pool } from '../src/shared/database/pool.js';

// afterAll(() => pool.end());

// describe('transport catalog', () => {
//   it('lists the four seeded routes (R3 and R6 not supplied)', async () => {
//     const r = await request(app).get('/routes').expect(200);
//     expect(r.body.routes.map((x: any) => x.code)).toEqual(['R1', 'R2', 'R4', 'R5']);
//   });

//   it('returns route stops exactly in seeded order with counts from the sheet', async () => {
//     const routes = (await request(app).get('/routes')).body.routes;
//     const counts: Record<string, number> = { R1: 17, R2: 20, R4: 31, R5: 26 };
//     for (const route of routes) {
//       const { body } = await request(app).get(`/routes/${route.id}/stops`).expect(200);
//       expect(body.stops).toHaveLength(counts[route.code]);
//       expect(body.stops.map((s: any) => s.sequence)).toEqual(body.stops.map((_: any, i: number) => i + 1));
//       if (route.code === 'R1') {
//         expect(body.stops[0].name).toBe('Koradi Naka');
//         expect(body.stops.at(-1).name).toBe('Morris College T Point');
//       }
//     }
//   });

//   it('never invents coordinates: stops without one expose null + status', async () => {
//     const r1 = (await request(app).get('/routes?q=R1')).body.routes[0];
//     const stops = (await request(app).get(`/routes/${r1.id}/stops`)).body.stops;
//     const wox = stops.find((s: any) => s.name === 'Wox Cooler');
//     expect(wox).toMatchObject({ lat: null, lon: null, coordinateStatus: 'missing' });
//   });

//   it('withholds the suspect geocoder matches for review', async () => {
//     const { body } = await request(app).get('/stops?q=Balaji').expect(200);
//     expect(body.stops[0]).toMatchObject({ lat: null, coordinateStatus: 'needs_review' });
//   });

//   it('withholds R4 Sai Mandir (implausible OSM match / reversal)', async () => {
//     const { body } = await request(app).get('/stops?q=Sai Mandir').expect(200);
//     const sai = body.stops.find((s: any) => s.name === 'Sai Mandir');
//     expect(sai).toMatchObject({ lat: null, lon: null, coordinateStatus: 'needs_review' });
//   });

//   it('withholds R5 University Library (implausible OSM match / reversal)', async () => {
//     const { body } = await request(app).get('/stops?q=University Library').expect(200);
//     const uni = body.stops.find((s: any) => s.name === 'University Library');
//     expect(uni).toMatchObject({ lat: null, lon: null, coordinateStatus: 'needs_review' });
//   });

//     it('uses the owner-verified coordinates for the merged Liberty stop', async () => {
//     const { body } = await request(app).get('/stops?q=Liberty').expect(200);
//     const liberty = body.stops.filter((s: any) => /liberty/i.test(s.name));
//     expect(liberty).toHaveLength(1);
//     expect(liberty[0].lat).toBeCloseTo(21.15901657, 6);
//     expect(liberty[0].lon).toBeCloseTo(79.07947588, 6);
//   });

//   it('shares a stop across routes only where identity is certain', async () => {
//     const morris = (await request(app).get('/stops?q=Morris College')).body.stops;
//     expect(morris).toHaveLength(1);
//     const { body } = await request(app).get(`/stops/${morris[0].id}/routes`).expect(200);
//     expect(body.routes.map((r: any) => r.code)).toEqual(['R1', 'R4']);
//     const rajiv = (await request(app).get('/stops?q=Rajiv Nagar')).body.stops;
//     expect(rajiv).toHaveLength(2); // different physical stops on R4 and R5
//   });

//   it('finds nearby stops with PostGIS', async () => {
//     const { body } = await request(app).get('/stops/nearby?lat=21.1590&lon=79.0795&radius=300').expect(200);
//     expect(body.stops[0].name).toMatch(/Liberty/);
//     expect(body.stops[0].distanceM).toBeLessThan(50);
//   });

//   it('validates input', async () => {
//     await request(app).get('/stops/nearby?lat=999&lon=79').expect(400);
//     await request(app).get('/routes/not-a-uuid').expect(400);
//     await request(app).get('/routes/00000000-0000-4000-8000-000000000000').expect(404);
//   });
// });





















import request from 'supertest';
import { describe, expect, it, afterAll } from 'vitest';
import { app } from './helpers.js';
import { pool } from '../src/shared/database/pool.js';

afterAll(() => pool.end());

const stopsByQuery = async (q: string) =>
  (await request(app).get(`/stops?q=${encodeURIComponent(q)}`).expect(200)).body.stops as any[];

describe('transport catalog', () => {
  it('lists the four seeded routes (R3 and R6 not supplied)', async () => {
    const r = await request(app).get('/routes').expect(200);
    expect(r.body.routes.map((x: any) => x.code)).toEqual(['R1', 'R2', 'R4', 'R5']);
  });

  it('returns route stops exactly in seeded order with counts from the final sheet', async () => {
    const routes = (await request(app).get('/routes')).body.routes;
    const counts: Record<string, number> = { R1: 16, R2: 18, R4: 28, R5: 25 };
    for (const route of routes) {
      const { body } = await request(app).get(`/routes/${route.id}/stops`).expect(200);
      expect(body.stops).toHaveLength(counts[route.code]);
      expect(body.stops.map((s: any) => s.sequence)).toEqual(body.stops.map((_: any, i: number) => i + 1));
      if (route.code === 'R1') {
        expect(body.stops[0].name).toBe('Koradi Naka');
        expect(body.stops.at(-1).name).toBe('Morris College T Point');
      }
    }
  });

  it('seeds 87 route-stop rows, 85 unique stops, 81 with coordinates', async () => {
    const q = await pool.query(
      `SELECT (SELECT count(*)::int FROM route_stops) AS rs,
              (SELECT count(*)::int FROM stops) AS s,
              (SELECT count(*)::int FROM stops WHERE location IS NOT NULL) AS c`);
    expect(q.rows[0]).toEqual({ rs: 87, s: 85, c: 81 });
  });

  it('never invents coordinates: a withheld stop exposes null + status', async () => {
    const r1 = (await request(app).get('/routes?q=R1')).body.routes[0];
    const stops = (await request(app).get(`/routes/${r1.id}/stops`)).body.stops;
    const moti = stops.find((s: any) => s.name === 'Moti Mahal');
    expect(moti).toMatchObject({ lat: null, lon: null, coordinateStatus: 'needs_review' });
  });

  it('withholds the four implausible geocoder points for review', async () => {
    const cases: [string, string][] = [
      ['Moti Mahal', 'Moti Mahal'],
      ['Parsodi', 'Parsodi'],
      ['Mahindra Colony', 'Mahindra Colony'],
      ['Rajiv Nagar', 'Rajiv Nagar (R5)'],
    ];
    for (const [q, name] of cases) {
      const stop = (await stopsByQuery(q)).find((s: any) => s.name === name);
      expect(stop, name).toMatchObject({ lat: null, lon: null, coordinateStatus: 'needs_review' });
    }
  });

  it('keeps coordinates that are plausible in the final sheet (Balaji Nagar, Sahara City)', async () => {
    for (const name of ['Balaji Nagar', 'Sahara City']) {
      const stop = (await stopsByQuery(name)).find((s: any) => s.name === name);
      expect(stop, name).toBeDefined();
      expect(stop.lat).not.toBeNull();
      expect(stop.coordinateStatus).toBe('unverified');
    }
  });

  it('does not contain the stops the owner removed from the final sheet', async () => {
    const removed = ['Railway Crossing', 'LIC Chowk', 'Sai Mandir', 'Snehnagar', 'Barakholi', 'Jinning Press'];
    for (const q of removed) expect(await stopsByQuery(q), q).toHaveLength(0);
  });

  it('uses the owner-verified coordinates for the merged Liberty stop', async () => {
    const liberty = (await stopsByQuery('Liberty')).filter((s: any) => /liberty/i.test(s.name));
    expect(liberty).toHaveLength(1);
    expect(liberty[0].lat).toBeCloseTo(21.15901657, 6);
    expect(liberty[0].lon).toBeCloseTo(79.07947588, 6);
  });

  it('shares a stop across routes only where identity is certain', async () => {
    const morris = await stopsByQuery('Morris College');
    expect(morris).toHaveLength(1);
    const { body } = await request(app).get(`/stops/${morris[0].id}/routes`).expect(200);
    expect(body.routes.map((r: any) => r.code)).toEqual(['R1', 'R4']);
    expect(await stopsByQuery('Rajiv Nagar')).toHaveLength(2); // different physical stops on R4 and R5
  });

  it('finds nearby stops with PostGIS', async () => {
    const { body } = await request(app).get('/stops/nearby?lat=21.1590&lon=79.0795&radius=300').expect(200);
    expect(body.stops[0].name).toMatch(/Liberty/);
    expect(body.stops[0].distanceM).toBeLessThan(50);
  });

  it('validates input', async () => {
    await request(app).get('/stops/nearby?lat=999&lon=79').expect(400);
    await request(app).get('/routes/not-a-uuid').expect(400);
    await request(app).get('/routes/00000000-0000-4000-8000-000000000000').expect(404);
  });
});