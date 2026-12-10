# TransitPulse — backend (Nagpur)

Modular monolith: Node 20+ · TypeScript · Express · PostgreSQL + PostGIS (tested on 19 / 3.7) · Socket.IO · Zod. Built from the architecture plan
(roadmap steps 12–20, 37–45, 47). Admin dashboard is out of scope; reference data is provisioned by scripts.

## Run it
```bash
# Needs PostgreSQL + PostGIS running locally (we use native PostgreSQL 19 + PostGIS 3.7)
cd server && cp .env.example .env  # set JWT_ACCESS_SECRET (>=32 chars) and DEMO_DRIVER_PASSWORD
npm install
npm run migrate && npm run seed    # schema + routes/stops from routes.xlsx + 4 demo drivers (dev only)
npm run dev                        # http://localhost:4000/health
npm test                           # integration tests need a *_test database (see TEST_DATABASE_URL)
npm run simulate -- D001           # fake driver app driving Route 1 so a passenger UI has live data
```
Maintenance (no admin UI): `DRIVER_PASSWORD=... npm run driver:create -- E123 "Name" [phone]`,
`npm run assignment:create -- E123 MH31-AB-1234 R2 [from] [until]`.

## Modules (match the diagram in plan §7)
| Diagram box | Folder | Notes |
|---|---|---|
| Auth Module | `modules/auth` | employee code + password (bcrypt), 15-min JWT, rotating opaque refresh tokens (hashed in DB) |
| Transport Catalog | `modules/transport` | routes, ordered stops, search, PostGIS nearby, routes-for-stop |
| Assignment Module | `modules/assignments` | `/driver/me`, `/driver/assignment/current` (keyed on the token's driver id) |
| Trip Module | `modules/trips` | start / get / complete; one active trip per bus and per driver (DB partial unique indexes) |
| GPS Ingestion Module | `modules/gps` | batch validation, idempotent insert, per-event acks, latest-position rule |
| Position Query Module | `modules/positions` | latest position + freshness (`live` / `stale` / `offline` / `inactive`) |
| Socket.IO Gateway | `modules/realtime` | rooms `route:<id>` / `bus:<id>`, snapshot on subscribe, fed by an in-process bus after commit |
| ETA Module (later) | `modules/eta` | provisional implementation, see limits below |

Layering: routes (thin) → service (rules) → repository (SQL). Shared: errors, validation, logger, DB pool.

## API
Passenger (public): `GET /routes?q=` · `/routes/:id` · `/routes/:id/stops` · `/routes/:id/vehicles` · `/stops?q=` ·
`/stops/nearby?lat&lon&radius` · `/stops/:id/routes` · `/buses/:id/position` · `/trips/:id/etas`

Driver (Bearer token): `POST /auth/driver/login` · `/auth/refresh` · `/auth/logout` · `GET /driver/me` ·
`/driver/assignment/current` · `POST /trips` · `GET /trips/:id` · `POST /trips/:id/gps-batches` · `POST /trips/:id/complete`

Socket.IO: client emits `subscribe {routeId|busId}` (ack returns `snapshot`); server emits `bus:position`, `bus:trip-ended`.

### GPS batch contract (for the driver app)
```jsonc
POST /trips/:id/gps-batches
{ "clientBatchId": "uuid", "points": [{ "clientEventId": "uuid", "recordedAt": "2026-12-08T10:00:00Z",
   "lat": 21.157, "lon": 79.079, "accuracyM": 8, "speedMps": 6, "headingDeg": 180, "altitudeM": 300 }] }
// -> 200 { acks: [{ index, clientEventId, status: "accepted"|"duplicate"|"rejected", reason? }], summary, tripStatus }
```
Delete a local event **only** when its ack is `accepted`, `duplicate` or `rejected` (all final). Any non-200 response
(network error, 5xx, 401 → refresh token first) means keep it and retry with the same `clientEventId`s, using backoff + jitter.
Rejection reasons: `invalid_payload`, `timestamp_in_future`, `too_old`, `before_trip_start`, `accuracy_too_low`,
`recorded_after_trip_end`, `trip_closed_grace_expired`, `trip_cancelled`.

## Decisions I made where the plan left things open (all env-tunable)
| Open question | Default used |
|---|---|
| One active trip per bus/driver? | Yes, enforced by index |
| Late upload after trip end | Points *captured during* the trip are accepted for 120 min after completion (`GPS_LATE_UPLOAD_GRACE_MINUTES`); points captured after the end are rejected; the trip is never reopened; latest position untouched |
| Accuracy / batch / age / clock skew | 100 m · 200 points · 72 h · 120 s future skew |
| Freshness | live ≤ 45 s, stale ≤ 5 min, else offline |
| Passenger accounts | None: read endpoints are public + rate-limited |
| Realtime scaling | In-process event bus; swap for Redis pub/sub if you run more than one API instance |

## Data issues found in routes.xlsx (important)
* Only **33 of 94** stop occurrences have coordinates (R1 6/17, R2 6/20, R4 8/31, R5 13/26). The rest are stored as `NULL`
  with `coordinate_status='missing'` — never invented. All present ones are OSM-geocoded, so they are `unverified`.
* **Withheld as implausible** (`needs_review`, location NULL): *Balaji Nagar* (R5; matched ~9 km off the corridor) and *Sahara City* (R4; city-level point).
* Merged as one physical stop: *Liberty Chowk* = *Liberty Square* (identical coords) and *Morris College T Point* (R1 end = R4 start).
  *Rajiv Nagar* on R4 and R5 is kept as **two** stops until verified.
* `dist_from_start_km` in the sheet is mostly placeholder zeros, so `distance_from_origin_m` is left NULL.
* Routes **3 and 6** have no stop lists, so they are not seeded.

Re-running `npm run seed` is safe. Edit `seeds/data/routes.json` and the override tables at the top of `seeds/seed-lib.ts` as you verify stops.

## Known limits / next steps
* **ETA is provisional**: straight-line distance × 1.3 between stops that have coordinates, no traffic, so method is `fallback`
  (never `live`) until verified `route_shapes` exist. Stops without coordinates get no ETA.
* Not built yet: route_shapes import, passenger-side offline ETA (client phase), driver SQLite queue / sync manager, the two apps.
* Location retention/deletion policy is undefined; `gps_points` grows unbounded (consider monthly partitioning).

## Tests (26, against real PostGIS)
Seed order & shared stops · nearby search · login / refresh rotation / replay · driver isolation · invalid trip transitions ·
GPS idempotent retry · partial batches · older point can't regress latest · stale/offline freshness · late-upload policy ·
oversize batch · ETA ordering · Socket.IO push + reconnect snapshot.
