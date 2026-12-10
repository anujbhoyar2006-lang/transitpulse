// Dev tool: acts as a driver app. Logs in, starts a trip and drives along the route's stops that have coordinates,
// uploading one GPS point per second in batches. Usage: npm run simulate -- D001 [apiUrl]
import 'dotenv/config';

import crypto from 'node:crypto';

const [code = 'D001', api = 'http://localhost:4000'] = process.argv.slice(2);
const password = process.env.DEMO_DRIVER_PASSWORD ?? 'ChangeMe123!';
const call = async (path: string, init: RequestInit & { token?: string } = {}) => {
  const r = await fetch(api + path, { ...init, headers: { 'content-type': 'application/json', ...(init.token ? { authorization: `Bearer ${init.token}` } : {}) } });
  const body = r.status === 204 ? null : await r.json();
  if (!r.ok) throw new Error(`${path} -> ${r.status} ${JSON.stringify(body)}`);
  return body as any;
};

const login = await call('/auth/driver/login', { method: 'POST', body: JSON.stringify({ employeeCode: code, password }) });
const token = login.accessToken;
const assignment = await call('/driver/assignment/current', { token });
const stops = (await call(`/routes/${assignment.route.id}/stops`)).stops.filter((s: any) => s.lat != null);
console.log(`Driving ${assignment.route.name} through ${stops.length} stops with coordinates`);
const trip = await call('/trips', { method: 'POST', token, body: JSON.stringify({}) }).catch(async (e) => { throw e; });

const STEPS_PER_LEG = 20;
let queue: any[] = [];
const flush = async () => {
  if (!queue.length) return;
  const batch = queue.splice(0, 50);
  const res = await call(`/trips/${trip.id}/gps-batches`, { method: 'POST', token, body: JSON.stringify({ clientBatchId: crypto.randomUUID(), points: batch }) });
  console.log(`uploaded ${batch.length}:`, res.summary);
};
process.on('SIGINT', async () => { await call(`/trips/${trip.id}/complete`, { method: 'POST', token, body: '{}' }); console.log('trip completed'); process.exit(0); });

for (let i = 0; i < stops.length - 1; i++) {
  for (let k = 0; k < STEPS_PER_LEG; k++) {
    const f = k / STEPS_PER_LEG, a = stops[i], b = stops[i + 1];
    queue.push({
      clientEventId: crypto.randomUUID(), recordedAt: new Date().toISOString(),
      lat: a.lat + (b.lat - a.lat) * f, lon: a.lon + (b.lon - a.lon) * f, accuracyM: 6, speedMps: 7,
      headingDeg: (Math.atan2(b.lon - a.lon, b.lat - a.lat) * 180 / Math.PI + 360) % 360,
    });
    if (queue.length >= 5) await flush();
    await new Promise((r) => setTimeout(r, 1000));
  }
}
await flush();
await call(`/trips/${trip.id}/complete`, { method: 'POST', token, body: '{}' });
console.log('route finished, trip completed');
