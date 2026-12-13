# TransitPulse — Confirmed Scope, Source Data & Database Design

> **Documentation rule:** This page separates (1) decisions explicitly confirmed by the user, (2) information transcribed from the supplied UI/notebook material, and (3) design proposals that have not been approved. No unconfirmed feature, workflow, technology, route detail, or business rule should be treated as a requirement.

## 1. Confirmed project decisions

| Item | Confirmed value |
| --- | --- |
| Project | TransitPulse |
| Transport network | Nagpur |
| Applications in scope | Passenger application and Driver application |
| Admin dashboard | Not in scope |
| Intelligent ETA | Requested feature: estimate arrival at upcoming stops using route distance, bus speed and available traffic data; support online estimates and offline passenger-side estimates from cached last-known bus data. Offline estimates must be labelled as predictions with data freshness. |
| Route notebook | Nagpur bus-stop map and route lists supplied by the user |
| Route 4 column order | Right-hand column continues the left-hand column, top-to-bottom |
| Route 5 column order | Right-hand column continues the left-hand column, top-to-bottom |

The passenger UI material previously reviewed contains Nagpur/NMC examples. The user's selected network is Nagpur. The project is modeled as a single Nagpur transit network; no separate operator entity is required.

## 2. Source material and what it establishes

### A. Hand-drawn Nagpur bus network map

The map shows six circled route numbers and labels around a central area. The visible labels include:

- New Nanda
- Koradi
- Fetri
- Ganesh Peth
- Kanthli
- Kapsi BK
- Wadi
- Jamtha
- Hingna
- Butibori

The map visually associates the numbered corridors with the following outer locations:

| Map route number | Visible outer label(s) |
| --- | --- |
| 1 | Koradi |
| 2 | Kanthli |
| 3 | Kapsi BK |
| 4 | Jamtha and the Butibori direction |
| 5 | Hingna |
| 6 | Fetri |

This is a hand-drawn schematic, not a surveyed map. It does not provide coordinates, exact road geometry, reliable distances, or a complete ordered stop list for every route. Do not derive these from the sketch.

### B. Route lists transcribed from the notebook

> **Superseded on 2026-12-12:** these notebook lists are kept as history. The route source is now new_routes_spreadsheet.xlsx (section 26), which removed seven stops and renamed several. The spellings below were corrected against the notebook photos.

The lists below preserve the order shown in the notebook. Spellings that are difficult to read are marked for verification rather than silently corrected.

#### Route 1

**Notebook heading:** Route 1
**Listed start:** Koradi Naka
**Listed end:** Morris College T-Point
**Listed entries:** 17

1. Koradi Naka
2. Wox Cooler
3. Farid Nagar
4. Railway Crossing 1
5. Faras Chowk
6. Mankapur Ring Road
7. Indoor Stadium Mankapur
8. Nelson Chowk
9. Pagal Khana Chowk
10. Sardar Chhaoni Chowk
11. Sadar Anjuman
12. Moti Mahal
13. Liberty Chowk
14. Kasturchand Park
15. RBI Chowk
16. Zero Mile Chowk
17. Morris College T-Point

#### Route 2

**Notebook heading:** Route 2
**Listed start:** Liberty Square
**Listed end:** Khairee Village
**Visible entries:** 20

1. Liberty Square
2. LIC Chowk
3. Gaddigodam
4. Gurudwara Kamptee Road
5. Sai Mandir Clark Town
6. Kadvi Chowk
7. Bezonbaug
8. 10 No. Puliya
9. Indora Chowk
10. Lal Godam
11. Teka Naka
12. Automotive Chowk
13. Pioli Nadi
14. Uppal Wadi
15. Khasara Naka No. 2
16. Bhilgaon
17. Naglok
18. Suman Vihar Bhilgaon
19. Kapilansh Chowk
20. Khairee Village

#### Route 4

**Notebook heading:** Route 4
**First listed entry:** Morris College T-Point
**Final listed entry:** Jamtha
**Visible entries:** 31

The user confirmed that the right-hand column continues the left-hand column, top-to-bottom. Therefore the transcribed order is:

1. Morris College T-Point
2. Moonlight
3. Panchsheel Chowk
4. Dhantoli
5. Lokmat Chowk
6. The Hitavada
7. Rahate Colony
8. Central Jail Quarters
9. Ajni Chowk
10. Ajni Metro Station
11. Sai Mandir
12. Chhatrapati Shivaji Maharaj Chowk
13. Snehnagar
14. Jaiprakash Nagar
15. Rajiv Nagar
16. Somalwada Chowk
17. Ujjwal Nagar
18. Sonegaon Police Station
19. Airport Metro Station
20. Barakholi
21. Shivangaon Phata
22. Chinchbhavan Chowk
23. New Airport Metro Station
24. Khapri Naka
25. Trupati Hotel
26. Khapri Phata
27. Parsodi
28. Empress Place
29. Gawshimanapur
30. Sahara City
31. Jamtha

The user confirmed the column continuation/order. The notebook does not independently establish whether every item is an official bus stop, nor does it provide coordinates or timing data.

#### Route 5

**Notebook heading:** Route 5
**First listed entry:** Jhansi Rani Chowk
**Final listed entry:** Hingna Gaon
**Visible entries:** 26

The user confirmed that the right-hand column continues the left-hand column, top-to-bottom. Therefore the transcribed order is:

1. Jhansi Rani Chowk
2. University Library
3. Institute of Engineers
4. Dharampeth
5. Shankar Nagar Square
6. LAD College
7. NIT Swimming Pool
8. Ambazari T-Point
9. Dharampeth College (notebook: Subhash Dharampeth Clg)
10. Subhash Nagar
11. Hingna T-Point
12. Yashoda Nagar
13. Vasudev Nagar
14. Hingna Naka
15. Balaji Nagar
16. Mahindra Colony
17. Lokmanya Nagar
18. IC Chowk
19. Electronic Zone Chowk
20. Rajiv Nagar
21. YCCE College
22. Wanadongri
23. Mahajan Wadi
24. Jinning Press
25. Hingna Raipur
26. Hingna Gaon

The user confirmed the column continuation/order. The notebook does not independently establish whether every item is an official bus stop, nor does it provide coordinates or timing data.

### C. Routes not detailed in the supplied notebook pages

- Route 3 appears on the map and is associated visually with Kapsi BK.
- Route 6 appears on the map and is associated visually with Fetri.
- No ordered stop lists for Route 3 or Route 6 were supplied in these images.

Do not invent stop sequences for Routes 3 or 6.

## 3. Current route-data inventory

| Route | Notebook list available? | Visible ordered entries | Listed first entry | Listed final entry |
| --- | --- | --- | --- | --- |
| Route 1 | Yes | 17 | Koradi Naka | Morris College T-Point |
| Route 2 | Yes | 20 | Liberty Square | Khairee Village |
| Route 3 | No | Not supplied | Not supplied | Map label: Kapsi BK |
| Route 4 | Yes | 31 | Morris College T-Point | Jamtha |
| Route 5 | Yes | 26 | Jhansi Rani Chowk | Hingna Gaon |
| Route 6 | No | Not supplied | Not supplied | Map label: Fetri |

There are 94 listed route-stop occurrences across Routes 1, 2, 4 and 5 (17 + 20 + 31 + 26). This is a count of entries in route lists, **not** a count of unique physical stops. Some names may refer to the same physical place across routes; that has not yet been checked.

## 4. Minimal database structure for the route data — proposal only

The following is a suggested relational representation of the route lists, not a user-approved final schema.

### Proposed entities

| Proposed table | What it would represent | Minimum data needed from the supplied lists |
| --- | --- | --- |
| `routes` | A numbered route | Route identifier/code |
| `stops` | A named stop/place | Stop identifier and transcribed name |
| `route_stops` | A stop's position within a route | Route identifier, stop identifier, sequence number |

### Proposed relationships

- One route has multiple route-stop rows.
- One stop name/place may be referenced by more than one route.
- `route_stops` records the order in which entries appear for each route.
- The same physical stop should only be deduplicated across routes after confirming that the names refer to the same place. Similar-looking names must not automatically be merged.

### What is not yet defined

No final SQL schema or migration should be treated as approved. The following have not been specified by the user in the information captured here:

- Primary-key strategy and identifier formats.
- Bus fleet details, registration numbers and capacities.
- Driver profile fields, credentials and authentication method.
- Assignment rules between drivers, buses and routes.
- Trip lifecycle and trip status rules.
- GPS payload fields, capture frequency and accuracy requirements.
- Offline storage technology, synchronization protocol and retry policy.
- Real-time transport mechanism.
- Passenger login/account requirements.
- ETA calculation, schedules, fares, payments, ticketing or notifications.
- Stop coordinates, route geometry, distance and travel-time data.
- Database engine and geospatial extension selection.
- Data retention, audit and privacy requirements.

These must be gathered as requirements or explicitly decided before being added to the final schema.

## 5. Earlier technical suggestions — not confirmed decisions

These options were discussed as recommendations, not accepted requirements:

- PostgreSQL with PostGIS.
- Node.js with Express.
- React for the client applications.
- Capacitor for a mobile driver application.
- Socket.IO for real-time updates.
- SQLite or IndexedDB for local storage.
- JWT authentication.
- A shared backend or modular-monolith architecture.

Do not describe any of these as implemented or finalized until the user confirms them.

## 6. Earlier UI review notes — keep separate from confirmed requirements

An earlier review of the Stitch UI screens noted that some passenger screens contained Nagpur/NMC examples while some driver screens contained Pune/PMPML examples (including Swargate, Shivajinagar, PMPML and Bus 101 / R-101). One driver active-trip screen showed Nagpur/NMC-style labels. These examples were inconsistent across the reviewed screens.

The user subsequently selected Nagpur as the project network. The Pune/PMPML sample content should therefore not be treated as confirmed TransitPulse route or fleet data. The actual driver-side data and workflows still need to be reconciled with the selected Nagpur network.

## 7. Data quality and validation still required

- Verify the uncertain handwritten stop spellings listed above.
- Confirm that each notebook entry is intended to be a bus stop, rather than a landmark or area label.
- Confirm whether similarly named entries across routes are the same physical stop before deduplicating.
- Obtain authoritative stop coordinates; none are present in the supplied notebook images.
- Obtain ordered stop lists for Routes 3 and 6 if those routes are to be included in the route database.
- Verify the map's route-to-endpoint associations against the actual route lists.
- Confirm the Route 4 and Route 5 sequences against the user's intended service data before production use. Their column order is confirmed, but the geographic correctness of each entry is not independently verified.

## 8. Change log (part 1)

- Project scope recorded: Nagpur network; Passenger and Driver applications; no Admin dashboard.
- Transcribed the supplied map and notebook lists for Routes 1, 2, 4 and 5.
- Recorded map-only references for Routes 3 and 6 without inventing their stop lists.
- User confirmed that the right-hand columns continue the left-hand columns, top-to-bottom, for both Route 4 and Route 5.
- Reclassified earlier technology, backend and feature suggestions as unconfirmed proposals so they are not mistaken for requirements.

---

# TransitPulse — Integrated Product, Database & Backend Architecture Plan

**Plan status:** Architecture proposal v1.0. Confirmed scope and source transcriptions are recorded above. The technical choices below are recommendations for implementation, not claims that the system already exists or that every choice has been approved.

## 9. Product understanding

TransitPulse is a two-sided public bus tracking system for the Nagpur network:

- The **Passenger application** helps a passenger discover routes/stops, inspect a route's stop sequence, find buses and view the latest available bus position and arrival information.
- The **Driver application** lets an authenticated driver view their assigned bus/route, operate a trip and collect location observations from the device.
- A **shared backend** is the source of truth for transport reference data, driver assignments, trip state and received GPS observations. It serves both applications.
- The **driver client must tolerate network loss**. GPS observations should be saved locally while offline and uploaded later without loss or duplication.
- The **passenger client consumes server-side location data**; it must not connect to or read the driver's local database.
- There is **no Admin dashboard in the current product scope**. Provision drivers, buses, routes and assignments through reviewed seed/import scripts or restricted maintenance operations.

### Product actors and boundaries

| Actor/system | Main responsibility | Authentication assumption |
| --- | --- | --- |
| Passenger | Discover routes/stops and view bus tracking | Public read access is the recommended starting point; confirm if passenger accounts are needed |
| Driver | View assignment, start/end trips, collect and sync GPS | Authenticated driver |
| Trusted data maintainer | Provision/update reference data and assignments | No dashboard; restricted operational access only |
| Backend | Enforce permissions, validate events, persist data and publish current position | Server-side authorization |
| Driver device storage | Queue GPS observations until acknowledged | Device-local, not shared with passenger app |

### Main end-to-end workflows

1. **Passenger discovery:** passenger chooses/searches a route or stop → backend returns route details and ordered stops → passenger can request active/latest bus positions for that route.
2. **Driver trip start:** driver signs in → backend returns current assignment → driver requests trip start → backend validates the assignment and creates an active trip.
3. **GPS capture:** device captures a timestamped location → creates a stable client event UUID → persists the event locally → attempts upload when connectivity permits.
4. **GPS synchronization:** client sends a batch → backend validates trip ownership/state and event fields → idempotently inserts unseen events → responds with per-event acknowledgements → client deletes/marks only acknowledged events.
5. **Live tracking:** accepted observations update a latest-position read model only if newer than the current observation → backend publishes a position update → passenger clients update their map.
6. **Trip end:** driver requests completion → backend validates and closes the trip → later-arriving queued points follow an explicit late-upload policy rather than silently reopening the trip.

## 10. Architecture principles

- Start with a **modular monolith**: one deployable backend with clear domain modules. Do not introduce microservices before scale or team boundaries require them.
- Keep the database relational and normalized. A route's stop sequence belongs in a join table, not a comma-separated field.
- Separate immutable GPS history from the latest-position read model.
- Treat GPS capture time and server receipt time as different facts.
- Make GPS ingestion idempotent so retries are safe.
- Do not let late/offline events move a bus marker backwards in time.
- Treat GPS freshness as part of the passenger response; an old position is not a live position.
- Keep coordinates and route geometry sourced from verified geocoding/field data, not estimated from the notebook sketch.
- Do not create passenger account, fare, ticketing, payment, notification or timetable features until confirmed as requirements.

## 11. Recommended technology baseline

| Layer | Recommended baseline | Reason / boundary |
| --- | --- | --- |
| Passenger client | React + TypeScript; map with OpenLayers | Fits the reviewed map-oriented UI and existing web direction |
| Driver client | React + TypeScript packaged with Capacitor if native/background location is required | Reuse frontend skills while exposing device location and local storage; verify OS background-location constraints early |
| Backend runtime | Node.js + TypeScript + Express | Familiar REST backend, straightforward modular structure |
| Database | PostgreSQL | Transactions, relational constraints and mature indexing |
| Spatial support | PostGIS | Nearby stops, distance and spatial filtering |
| Driver local queue | SQLite on mobile; IndexedDB only if driver is a browser/PWA | Durable offline queue; select after final driver platform decision |
| Realtime | Socket.IO over WebSocket, with REST fallback/reconnect | Push new bus positions to passenger clients |
| Authentication | Short-lived access token + refresh/session strategy; password hashes with Argon2id or bcrypt | Driver-only authentication to start; secure token lifecycle |
| Validation | Zod schemas at API boundaries | Validate request payloads and GPS batches |
| Testing | Vitest/Jest + Supertest; PostgreSQL/PostGIS integration tests | Test business rules and real spatial queries |
| Deployment | One API service + managed PostgreSQL/PostGIS; TLS and environment-based secrets | Keep initial operations simple |

These are proposed defaults. Confirm driver platform, hosting provider, map tile/source policy, realtime provider and token strategy before implementation.

## 12. Database design — recommended logical model

### A. Reference and transport data

| Table | Key columns | Purpose / rules |
| --- | --- | --- |
| `drivers` | id, employee_code, full_name, phone, password_hash, status | Driver identity and server-side credentials. Employee code is unique within this single-network system. Never store plaintext passwords. |
| `buses` | id, registration_number, capacity, status | Physical vehicle in the TransitPulse fleet. Registration number is unique. |
| `stops` | id, canonical_name, location geography(Point,4326), status | One canonical physical stop/place. Coordinates may remain null until verified. |
| `stop_name_variants` | id, stop_id, source_name, source, verification_status | Preserve notebook spelling/aliases and source provenance without losing the original transcription. |
| `routes` | id, route_code, display_name, origin_stop_id, destination_stop_id, status | Numbered directional service, e.g. R1, R2, R4, R5. Route code is unique within TransitPulse. |
| `route_stops` | route_id, stop_sequence, stop_id, distance_from_origin_m, planned_offset_minutes | Ordered route-stop association. Composite primary key (route_id, stop_sequence); unique (route_id, stop_id) unless circular/repeated-stop routes are later required. |
| `route_shapes` | id, route_id, direction, geom LineString | Verified road/path geometry for map rendering and route-distance-based ETA. Required for reliable road-distance ETA; populate only from verified route geometry, never derive from the hand sketch. |

### B. Driver operations and trip data

| Table | Key columns | Purpose / rules |
| --- | --- | --- |
| `driver_assignments` | id, driver_id, bus_id, route_id, valid_from, valid_until, status | Which driver operates which bus on which route during a validity window. Enforce no overlapping active assignments for the same driver or bus if that is the agreed operating rule. |
| `trips` | id, assignment_id, started_at, ended_at, status, start_location, end_location | Actual execution of an assignment. Status lifecycle: scheduled/created → in_progress → completed or cancelled. Keep only states the application actually needs. |
| `gps_points` | id, trip_id, client_event_id, recorded_at, received_at, location, accuracy_m, speed_mps, heading_degrees, altitude_m | Append-only accepted GPS observations. Unique (trip_id, client_event_id) makes retries idempotent. |
| `latest_bus_positions` | bus_id, trip_id, gps_point_id, observed_at, location, updated_at | One latest accepted position per bus, maintained transactionally from gps_points for fast reads; the authoritative server-side last-known position. |
| `bus_stop_etas` | trip_id, stop_sequence, stop_id, estimated_arrival_at, remaining_distance_m, estimated_duration_seconds, calculated_at, last_gps_point_id, prediction_method, confidence_score, traffic_delay_seconds | Current ETA snapshot for each upcoming stop on a trip. Composite primary key (trip_id, stop_sequence); refresh as accepted GPS/traffic inputs change. |
| `gps_sync_batches` (optional) | id, trip_id, client_batch_id, received_at, accepted_count, duplicate_count, rejected_count, status | Operational audit/diagnostics for offline batch uploads. The per-event idempotency key remains authoritative. |

### Relationship/cardinality summary

- Drivers, buses and routes are managed directly within the single TransitPulse network; there is no operator entity or operator foreign key.
- Route many ↔ many stops through route_stops; route_stops stores the order.
- Driver, bus and route each 1 → many historical assignments.
- Assignment 1 → many trips over time.
- Trip 1 → many GPS points.
- Bus 1 → zero or one latest position.
- Trip 1 → many bus-stop ETA rows; each ETA row identifies one stop in the trip's route sequence.
- Stop 1 → many bus-stop ETA rows across different trips.
- A bus-stop ETA may reference the GPS point used as its prediction input.
- GPS sync batch belongs to one trip and contains/references client event IDs.

### Important normalization and integrity decisions

1. **Do not store a list of stop names in routes.** Store each physical stop once and link it through route_stops.
2. **Do not automatically merge similar names.** Keep separate candidate stop records until field/geocoding verification establishes that they are the same physical place.
3. **Preserve source spelling.** Store the notebook's raw name in stop_name_variants and a separately reviewed canonical name in stops.
4. **Route endpoints should agree with the first and last route_stops rows.** Enforce this in a route-publishing transaction or validation procedure; ordinary foreign keys alone do not guarantee it.
5. **Use UUID primary keys for application entities** and BIGINT identity for high-volume GPS rows. Client-generated UUIDs identify GPS events.
6. **Use timestamptz** for server and device event timestamps; store device capture time and server receipt time separately.
7. **Use geography(Point,4326)** for stop and GPS locations. Construct points with longitude first, latitude second.
8. **Add a GiST index** on stop and GPS geography columns; add B-tree indexes for route-stop lookup and trip/time history.
9. **Use CHECK constraints** for positive sequence numbers, non-negative accuracy/speed, valid heading range and valid assignment/trip time order.
10. **Keep latest_bus_positions derived.** gps_points is the historical source of truth.
11. **Prevent stale writes:** update a bus's latest position only if the incoming recorded_at is newer than the currently stored observed_at.
12. **Define retention and partitioning later.** Start with indexed GPS history; introduce time partitioning/archival only when measured volume justifies it.
13. **Keep ETA as a derived prediction, not a source-of-truth schedule.** Store the latest prediction per trip/stop sequence with calculation time, source GPS point, method and confidence. Recalculate after valid newer location data and relevant traffic updates.
14. **Keep offline passenger prediction distinct from live tracking.** The passenger app caches the last known position and ETA data locally; when offline, it may extrapolate a provisional ETA using cached route geometry and recent speed, but must display the observation time and stale/offline status. It must not present extrapolated coordinates as a newly received live position.

## 13. Initial PostgreSQL schema outline

This is a recommended migration outline, not yet a production migration. Names and policies can be refined after requirements validation. The implemented schema lives in `server/migrations` and is authoritative where it differs from this outline.

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TYPE entity_status AS ENUM ('active', 'inactive');
CREATE TYPE trip_status AS ENUM ('in_progress', 'completed', 'cancelled');

CREATE TABLE drivers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_code VARCHAR(40) NOT NULL,
  full_name VARCHAR(140) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  password_hash TEXT NOT NULL,
  status entity_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (employee_code),
  UNIQUE (phone)
);

CREATE TABLE buses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_number VARCHAR(20) NOT NULL UNIQUE,
  capacity SMALLINT CHECK (capacity IS NULL OR capacity > 0),
  status entity_status NOT NULL DEFAULT 'active'
);

CREATE TABLE stops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  canonical_name VARCHAR(180) NOT NULL,
  location GEOGRAPHY(POINT, 4326),
  status entity_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX stops_location_gix ON stops USING GIST(location);

CREATE TABLE stop_name_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stop_id UUID NOT NULL REFERENCES stops(id),
  source_name VARCHAR(180) NOT NULL,
  source VARCHAR(40) NOT NULL DEFAULT 'notebook',
  verification_status VARCHAR(24) NOT NULL DEFAULT 'unverified',
  UNIQUE (stop_id, source_name, source)
);

CREATE TABLE routes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  route_code VARCHAR(20) NOT NULL,
  display_name VARCHAR(180),
  origin_stop_id UUID REFERENCES stops(id),
  destination_stop_id UUID REFERENCES stops(id),
  status entity_status NOT NULL DEFAULT 'active',
  UNIQUE (route_code),
  CHECK (origin_stop_id IS NULL OR destination_stop_id IS NULL
         OR origin_stop_id <> destination_stop_id)
);

CREATE TABLE route_stops (
  route_id UUID NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
  stop_sequence SMALLINT NOT NULL CHECK (stop_sequence > 0),
  stop_id UUID NOT NULL REFERENCES stops(id),
  distance_from_origin_m INTEGER CHECK (distance_from_origin_m IS NULL OR distance_from_origin_m >= 0),
  planned_offset_minutes INTEGER CHECK (planned_offset_minutes IS NULL OR planned_offset_minutes >= 0),
  PRIMARY KEY (route_id, stop_sequence),
  UNIQUE (route_id, stop_id)
);
CREATE INDEX route_stops_stop_idx ON route_stops(stop_id);

CREATE TABLE driver_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id UUID NOT NULL REFERENCES drivers(id),
  bus_id UUID NOT NULL REFERENCES buses(id),
  route_id UUID NOT NULL REFERENCES routes(id),
  valid_from TIMESTAMPTZ NOT NULL,
  valid_until TIMESTAMPTZ,
  status entity_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (valid_until IS NULL OR valid_until > valid_from)
);
CREATE INDEX assignments_driver_period_idx
  ON driver_assignments(driver_id, valid_from, valid_until);
CREATE INDEX assignments_bus_period_idx
  ON driver_assignments(bus_id, valid_from, valid_until);

CREATE TABLE trips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES driver_assignments(id),
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ended_at TIMESTAMPTZ,
  status trip_status NOT NULL DEFAULT 'in_progress',
  start_location GEOGRAPHY(POINT, 4326),
  end_location GEOGRAPHY(POINT, 4326),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (ended_at IS NULL OR ended_at >= started_at)
);
CREATE UNIQUE INDEX one_active_trip_per_assignment
  ON trips(assignment_id) WHERE status = 'in_progress';
CREATE INDEX trips_started_idx ON trips(started_at DESC);

CREATE TABLE gps_points (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  trip_id UUID NOT NULL REFERENCES trips(id),
  client_event_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  location GEOGRAPHY(POINT, 4326) NOT NULL,
  accuracy_m REAL CHECK (accuracy_m IS NULL OR accuracy_m >= 0),
  speed_mps REAL CHECK (speed_mps IS NULL OR speed_mps >= 0),
  heading_degrees REAL CHECK (
    heading_degrees IS NULL OR (heading_degrees >= 0 AND heading_degrees < 360)
  ),
  altitude_m REAL,
  UNIQUE (trip_id, client_event_id)
);
CREATE INDEX gps_points_trip_time_idx ON gps_points(trip_id, recorded_at DESC);
CREATE INDEX gps_points_location_gix ON gps_points USING GIST(location);

CREATE TABLE latest_bus_positions (
  bus_id UUID PRIMARY KEY REFERENCES buses(id),
  trip_id UUID NOT NULL REFERENCES trips(id),
  gps_point_id BIGINT NOT NULL REFERENCES gps_points(id),
  observed_at TIMESTAMPTZ NOT NULL,
  location GEOGRAPHY(POINT, 4326) NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX latest_positions_location_gix
  ON latest_bus_positions USING GIST(location);
```

### Migration notes and safeguards

- The schema outline deliberately does not seed uncertain stop spellings or invented coordinates.
- Add a database trigger or service-level transaction to ensure routes.origin_stop_id and destination_stop_id match the first and last route_stops rows.
- Before enforcing assignment non-overlap, confirm whether split shifts, relief drivers, spare buses or overlapping planned records are allowed. If non-overlap is confirmed, use PostgreSQL range/exclusion constraints (with btree_gist) or a transactional assignment service.
- Enforce one active trip per bus as well as per assignment if the business rule is one bus cannot operate two trips simultaneously. This needs a safe transactional check or a denormalized bus_id on trips with a partial unique index.
- Validate that the assignment's driver, bus and route are active and that the requesting driver owns the assignment before starting a trip.
- Restrict GPS upload to the authenticated driver and a trip assigned to that driver. Decide how long after completion late offline GPS points may be accepted.
- Use per-event acknowledgement. Do not delete a device event just because a batch request was sent.
- Do not use a database default for recorded_at; it is the device capture timestamp. received_at is server generated.
- GPS payloads should be bounded by maximum batch size and maximum acceptable event age/future skew; exact limits are operational decisions to set after testing.

## 14. Backend architecture — modular monolith

### High-level component view

```mermaid
flowchart TB
  PASS["Passenger React App"]
  DRIVER["Driver App"]
  LOCAL[("Driver Local Queue")]
  API["Express API"]
  AUTH["Auth Module"]
  CATALOG["Transport Catalog Module"]
  ASSIGN["Assignment Module"]
  TRIP["Trip Module"]
  INGEST["GPS Ingestion Module"]
  POSITION["Position Query Module"]
  ETA["ETA Module (later)"]
  REALTIME["Socket.IO Gateway"]
  DB[("PostgreSQL + PostGIS")]

  PASS --> API
  DRIVER --> API
  DRIVER <--> LOCAL
  API --> AUTH
  API --> CATALOG
  API --> ASSIGN
  API --> TRIP
  API --> INGEST
  API --> POSITION
  API --> ETA
  AUTH --> DB
  CATALOG --> DB
  ASSIGN --> DB
  TRIP --> DB
  INGEST --> DB
  POSITION --> DB
  ETA --> DB
  INGEST --> REALTIME
  REALTIME --> PASS
```

### Backend modules and responsibilities

| Module | Responsibilities | Owns / reads |
| --- | --- | --- |
| Auth | Driver login, refresh/logout, password verification, token/session checks | drivers and session/token records if refresh sessions are persisted |
| Transport catalog | Read routes, stops, ordered route stops, route search and nearby-stop queries | routes, stops, route_stops |
| Fleet/assignment | Return current driver assignment; controlled assignment creation/update | drivers, buses, driver_assignments |
| Trips | Start, inspect and complete trips; validate lifecycle transitions | trips, driver_assignments |
| GPS ingestion | Validate GPS batches, deduplicate events, persist points, update latest position | gps_points, latest_bus_positions |
| Position query | Return latest bus position, freshness and route association | latest_bus_positions, trips, assignments |
| Realtime gateway | Authenticate/authorize socket connections and publish position events | Consumes accepted position updates |
| ETA | Calculate and refresh arrival predictions for upcoming stops using remaining route distance, recent speed and available traffic data; expose prediction freshness and confidence | `bus_stop_etas`, `route_shapes`, `route_stops`, `gps_points`, `latest_bus_positions`; passenger client also caches last-known position/ETA for offline estimates |

The transport catalog is read-oriented for passenger access. Write operations for operator reference data and assignments are restricted to trusted maintenance scripts or protected backend credentials; there is no public admin UI.

### Suggested project folder structure

```
transitpulse/
  apps/
    passenger-web/
    driver-app/
  server/
    src/
      config/
      middleware/
      modules/
        auth/
          auth.routes.ts
          auth.controller.ts
          auth.service.ts
          auth.repository.ts
          auth.schemas.ts
        transport/
        assignments/
        trips/
        gps/
        positions/
        realtime/
        eta/
      shared/
        errors/
        validation/
        logger/
        database/
      app.ts
      server.ts
    migrations/
    seeds/
    tests/
  packages/
    shared-types/
```

Keep controllers thin: parse HTTP input, call a service, map the result to a response. Put business rules in services and SQL access in repositories. Do not let controllers contain SQL or trip-state logic.

## 15. API surface — first version

All routes below are proposals. Use versioned paths such as `/api/v1`.

### Public passenger endpoints

| Method and path | Purpose |
| --- | --- |
| GET `/routes` | List/search active routes |
| GET `/routes/:routeId` | Route metadata and endpoints |
| GET `/routes/:routeId/stops` | Ordered route stops |
| GET `/stops/nearby?lat=&lon=&radius=` | Nearby stops using PostGIS |
| GET `/stops/:stopId/routes` | Routes serving a stop |
| GET `/routes/:routeId/vehicles` | Active buses and latest positions on a route |
| GET `/buses/:busId/position` | Latest position, observedAt and freshness |
| GET `/trips/:tripId/etas` | Current ETA predictions for each upcoming stop on a trip, including calculatedAt, prediction method and confidence |

### Driver-authenticated endpoints

| Method and path | Purpose |
| --- | --- |
| POST `/auth/driver/login` | Driver authentication |
| POST `/auth/refresh` | Refresh session/token if refresh strategy is selected |
| POST `/auth/logout` | Revoke refresh session |
| GET `/driver/me` | Driver profile |
| GET `/driver/assignment/current` | Current bus and route assignment |
| POST `/trips` | Start a trip from a valid assignment |
| GET `/trips/:tripId` | Current trip details/status |
| POST `/trips/:tripId/gps-batches` | Upload offline/online GPS batch |
| POST `/trips/:tripId/complete` | End trip |

### Restricted maintenance endpoints or scripts

- Create/update driver, bus, stop, route and route-stop records.
- Import reviewed route/stop CSV data.
- Create/end driver assignments.
- No browser-facing admin dashboard is included.
- Protect maintenance operations with separate credentials/roles and audit changes.

### Example GPS event contract

```json
{
  "clientEventId": "device-generated-uuid",
  "recordedAt": "2026-12-03T10:30:00.000Z",
  "latitude": 21.1458,
  "longitude": 79.0882,
  "accuracyM": 8.5,
  "speedMps": 7.2,
  "headingDegrees": 110
}
```

The coordinates above are illustrative only, not a verified TransitPulse stop or bus coordinate. Batch requests contain an array of these events and a client batch identifier. The backend returns accepted, already-seen and rejected event IDs with reason codes. The driver client retains anything not positively acknowledged. (The implemented field names are `lat`, `lon` and `headingDeg`; see the Implementation status section at the end.)

## 16. Critical GPS synchronization and real-time sequence

1. Driver device obtains a location observation.
2. Client validates basic values and assigns a stable UUID.
3. Client persists it in the local queue before attempting network upload.
4. A background/foreground sync worker sends a bounded batch when network is available.
5. Server authenticates the driver, verifies trip ownership and checks trip state.
6. Server validates coordinates, timestamp skew, accuracy and payload size.
7. Server inserts with conflict handling on (trip_id, client_event_id).
8. In the same transaction, server updates latest_bus_positions only if the accepted observation is newer than the stored observation.
9. Server commits, then returns per-event acknowledgements.
10. Client marks/deletes only acknowledged event IDs.
11. Server publishes a compact bus-position event to the authorized realtime channel.
12. Passenger client updates the marker and shows the observation time/freshness.

### Offline and stale-data behavior

- No internet: queue locally; never discard unsent points.
- Retry: exponential backoff with jitter; reuse the same event IDs.
- Duplicate retry: backend returns already-seen/duplicate acknowledgement; no duplicate history row.
- Out-of-order upload: retain historical point but do not regress latest_bus_positions.
- Old latest position: passenger UI must show "last updated" and stale/offline status instead of implying live movement.
- App termination/restart: queued events survive because persistence is durable.
- Device clock error: preserve device recorded_at but flag suspicious timestamps; received_at remains server time.
- Trip completion during offline period: implement a documented grace/late-upload policy; never silently reopen the trip.

### Intelligent ETA — online and offline behavior

**Purpose:** Provide an estimated arrival timestamp for each upcoming stop on an active bus trip. ETA is a prediction, not a timetable guarantee.

**Online calculation**

1. Accept and validate a new GPS observation; preserve its device capture time and server receipt time.
2. Update `latest_bus_positions` only when the observation is newer than the stored position.
3. Match the bus's progress to the ordered `route_stops` sequence and verified `route_shapes` geometry.
4. Calculate remaining road distance to each upcoming stop. Do not substitute straight-line distance when verified route geometry is available.
5. Estimate effective speed from recent valid GPS observations; use available traffic data to adjust travel time when a trustworthy traffic source exists.
6. Calculate an arrival timestamp for every upcoming stop and upsert the current prediction into `bus_stop_etas`.
7. Return the ETA together with `calculated_at`, the GPS observation used, prediction method, confidence and location freshness.

**Offline passenger behavior**

- The passenger app must cache the last received bus position, its `observed_at` timestamp, the relevant route/stop sequence and the latest ETA snapshot while online.
- If the passenger loses connectivity, the app can locally extrapolate a provisional arrival estimate using the cached last-known location, last reliable/recent speed estimate and cached route distance/geometry.
- Offline extrapolation is client-side; the backend cannot receive new GPS data or know the bus's actual movement while disconnected.
- Traffic conditions cannot be refreshed offline. Any traffic adjustment is only the last cached value, if available, and must be treated as stale.
- Show a clear offline / estimated label, the time the bus location was last observed and an age/freshness indicator. Confidence should decrease as the observation gets older; after a configured freshness limit, show the last known ETA or "ETA unavailable" rather than implying precision.
- Do not move the shared server-side `latest_bus_positions` marker based on a passenger device's extrapolation.

**Driver offline synchronization**

- The driver app continues to persist GPS observations in its durable local queue and uploads them after connectivity returns.
- The backend deduplicates by `(trip_id, client_event_id)`, retains valid late historical points, and updates the latest position only if a point is newer than the stored observation.
- After accepted new points arrive, the backend recalculates online ETAs and publishes refreshed predictions to connected passengers.

**Prediction methods**

- `live`: calculated from sufficiently fresh server-received GPS observations, route geometry and current available traffic inputs.
- `extrapolated`: calculated from cached/older position and speed inputs without a fresh observation; use an explicit stale-data warning.
- `fallback`: used when detailed geometry, recent speed or traffic inputs are unavailable; use a documented conservative speed/baseline and clearly identify lower confidence.

**Proposed ETA persistence model**

- `bus_stop_etas` uses `(trip_id, stop_sequence)` as its composite primary key so one current ETA is stored for each upcoming stop in a trip.
- `stop_id` identifies the physical stop; `estimated_arrival_at` is the predicted timestamp; `remaining_distance_m` and `estimated_duration_seconds` preserve the calculation outputs.
- `calculated_at` records prediction time; `last_gps_point_id` identifies the GPS input; `prediction_method` records `live`, `extrapolated` or `fallback`; `confidence_score` is a nullable 0–100 value; `traffic_delay_seconds` records the traffic adjustment when available.
- Passenger offline extrapolations are not written back as authoritative server ETA rows. They remain local to the passenger app until the server can provide a fresh prediction.

**Open implementation parameters:** choose a traffic data provider, GPS freshness thresholds, speed-smoothing method, confidence calculation and fallback speed policy before production. These are not specified by the current source route notebook.

## 17. Security, privacy and reliability

- Store password hashes only; never store plaintext credentials or hard-code secrets in the app.
- Use TLS for all client-server traffic.
- Authorize every driver action against the authenticated driver, assignment and trip.
- Validate every API payload at the boundary; reject impossible coordinates, invalid timestamps and oversized batches.
- Rate-limit login and GPS upload endpoints; set batch and request size limits.
- Do not expose driver personal data through public passenger endpoints.
- Public tracking should expose only the minimum vehicle/route/location data needed by passengers.
- Define location-data retention, access logging and deletion policy before production.
- Keep database credentials and signing secrets in deployment secret storage, never in source control.
- Use structured logs with request IDs and trip IDs; avoid logging passwords, tokens or unnecessary precise location histories.
- Monitor API errors, GPS ingestion latency, sync rejection rate, stale-position count and realtime disconnects.

## 18. Build and delivery plan

| Phase | Deliverables | Exit criteria |
| --- | --- | --- |
| 0. Source-data validation | Confirm spellings, route list ordering, R3/R6 data, canonical stop identity | Reviewed route/stop import sheet; unresolved entries explicitly marked |
| 1. Database foundation | PostgreSQL/PostGIS, migrations, constraints, indexes, seed scripts | Schema migrates cleanly; R1/R2/R4/R5 can be queried in correct sequence |
| 2. Backend foundation | Express app, config, error handling, validation, DB connection, tests | Health check and integration tests pass |
| 3. Driver identity and assignments | Login, driver profile, assignment retrieval, maintenance seed/import scripts | Correct driver sees only their assignment |
| 4. Trip lifecycle | Start/current/complete trip endpoints | Invalid transitions and duplicate active trips rejected |
| 5. Offline GPS | Local queue, batch API, idempotency, acknowledgement and retry | Offline capture survives restart and reconnects without data loss/duplication |
| 6. Passenger live tracking | Route/stop discovery, latest positions, Socket.IO updates | Passenger sees correct bus and a visible freshness timestamp |
| 7. ETA and hardening | ETA baseline, monitoring, security, load and device tests | ETA quality is measured; stale GPS and failure cases are handled |

### Test scenarios that must pass

- Route stop order returns exactly as seeded.
- A stop shared by two routes is represented once only after identity is verified.
- Driver cannot start a trip assigned to another driver.
- A driver cannot create two simultaneous active trips where the operating rule forbids it.
- Retrying the same GPS batch does not duplicate GPS points.
- A batch partially accepted by the server only clears acknowledged events from the local queue.
- An older offline GPS point cannot replace a newer latest position.
- Passenger API indicates stale location when the last observation is old.
- Invalid latitude/longitude, future timestamps and poor-accuracy points are handled by documented rules.
- Driver app restart does not lose pending GPS records.
- Socket reconnect obtains the latest position so missed events do not leave the passenger map stale.

## 19. Source-data import plan for the notebook routes

- Create four route records initially: R1, R2, R4 and R5.
- Import the 94 transcribed route-stop occurrences as ordered rows, preserving the exact sequence confirmed by the user.
- Resolve canonical stop identity before deduplicating across routes. 94 is the occurrence count, not the unique-stop count.
- Preserve raw handwritten variants and mark unclear names for verification.
- Do not invent coordinates. Leave location null until verified geocoding or field collection.
- Create R3 and R6 route placeholders only if useful for route discovery; do not publish them as complete routes until their ordered stop lists are obtained.
- Keep the map's corridor labels as source notes, not as a substitute for route stop data.
- The Route 4 and Route 5 second columns are confirmed by the user to continue the first columns from top to bottom.

## 20. Decisions still needed before implementation

These are the remaining questions that materially affect the schema or runtime. They are intentionally not guessed:

1. Is the driver client a native Android app (Capacitor) or a mobile web/PWA? Background GPS requirements may determine this.
2. Can one bus have multiple shifts/drivers in a day, and can a driver or bus have overlapping planned assignments?
3. What is the expected GPS sampling interval and acceptable location accuracy?
4. How long after trip completion should offline GPS points still be accepted?
5. Are passenger accounts definitely unnecessary, or does the product require saved routes/favorites?
6. What are the verified spellings, coordinates and physical identities of the handwritten stops?
7. Can the detailed Route 3 and Route 6 stop lists be supplied?
8. Which hosting provider and map tile/geocoding source will be used?
9. Which traffic-data source, GPS freshness threshold, speed-smoothing method, confidence calculation and fallback speed policy should the ETA module use? These implementation parameters remain undecided; the Intelligent ETA feature itself has been requested.

## 21. Current implementation recommendation

Proceed in architecture-first order:

**Validate route data and geometry → finalize schema → implement migrations and seed scripts → build driver auth/assignment → trip lifecycle → offline GPS sync → passenger live tracking → online ETA → passenger-side offline ETA and hardening.**

Do not begin with ETA or realtime map animation before the trip/GPS data pipeline is reliable. The core product value depends on trustworthy location capture and synchronization.

## 22. Change log

- 2026-12-03 — Consolidated the confirmed Nagpur / Passenger + Driver / no-admin-dashboard scope, the map and notebook route transcriptions, and the user's Route 4/Route 5 column-order confirmation.
- 2026-12-03 — Added product interpretation, normalized database proposal, PostgreSQL/PostGIS migration outline, modular-monolith backend plan, API contracts, GPS offline synchronization, security, testing and phased delivery plan.
- 2026-12-04 — Added the requested Intelligent ETA feature for upcoming stops, online calculation from route distance/recent speed/available traffic, passenger-side offline estimation from cached last-known data, ETA persistence/read API, freshness/confidence signalling and implementation parameters still to decide.
- Architecture and technology entries are proposals pending explicit approval; the route transcriptions are source-derived and retain verification notes.
- 2026-12-11 — Added section 23 (implementation status) when the backend was imported into the repository.

## 23. Implementation status (added 2026-12-11; not a Notion-confirmed decision)

> **Superseded on 2026-12-12:** the counts and withheld stops below describe the old notebook seed. Current data (section 26): 4 routes, 85 stops, 87 route-stop rows, 81 with coordinates.

This section records what exists in the repository. It does not approve any proposal above.

**Built and verified locally (26 of 26 tests passing):**
- Backend in `server/`: Node 20+, TypeScript, Express, Socket.IO, Zod, Vitest.
- Modules: auth, transport, assignments, trips, gps, positions, realtime, eta.
- Migrations `001_reference_data`, `002_fleet_trips_gps`, `003_auth_sessions` in `server/migrations`. These are authoritative where they differ from the outline in section 13.
- Seed from `server/seeds/data/routes.json`: 4 routes (R1, R2, R4, R5), 92 unique stops (30 with coordinates), 94 route-stop rows, and demo drivers D001 to D004.
- Local development database: PostgreSQL 19 with PostGIS 3.7 (no Docker).

**Defaults the backend uses where this page was undecided (all env-tunable, awaiting confirmation):**

| Open question | Default in code |
| --- | --- |
| One active trip per bus/driver | Yes, enforced by partial unique indexes |
| Late upload after trip end | Points captured during the trip are accepted for 120 minutes after completion; the trip is never reopened |
| Accuracy / batch / age / clock skew | 100 m, 200 points, 72 h, 120 s future skew |
| Freshness | live up to 45 s, stale up to 5 min, otherwise offline |
| Passenger accounts | None; read endpoints are public and rate-limited |
| Realtime scaling | In-process event bus (use Redis pub/sub for multiple instances) |

**Implemented GPS batch field names** (differ slightly from the illustrative example in section 15): `clientBatchId`, and per point `clientEventId`, `recordedAt`, `lat`, `lon`, `accuracyM`, `speedMps`, `headingDeg`, `altitudeM`.

**Seed data findings:**
- Stops withheld as implausible, with location NULL: Sahara City (R4) and Balaji Nagar (R5).
- Merged as one physical stop: Liberty Chowk = Liberty Square, and Morris College T-Point (end of R1, start of R4). Rajiv Nagar on R4 and R5 is kept as two stops until verified.
- `distance_from_origin_m` is NULL because the source sheet's distances were placeholders.
- Routes 3 and 6 are not seeded.

**ETA:** provisional. Straight-line distance times 1.3 between stops with coordinates, no traffic, method `fallback`, until verified `route_shapes` exist.

**Not built yet:** `route_shapes` import, passenger-side offline ETA, driver SQLite queue and sync manager, the Driver app and the Passenger app.

## 24. Decisions and data findings (added 2026-12-12; edited directly in this file)

> **Partly superseded on 2026-12-12:** section 26 replaces the data counts and the withheld-stop list. The decisions on route direction, Liberty and Morris College still stand.

**Confirmed by the project owner**
- Morris College T-Point (end of R1, start of R4) is one physical stop.
- The ETA model is being built by another team member. This project integrates it and does not build it. The provisional ETA in the backend is a placeholder until then.
- Route direction (decided 2026-12-12): each route is modelled in one direction only, as listed in the notebook. Return trips are out of scope until return stop lists are supplied. The database and code are unchanged; the route_shapes direction column stays but only the forward direction is used.
- Liberty Chowk (R1) and Liberty Square (R2) are one physical stop, confirmed on a map on 2026-12-12.
- Liberty stop coordinates 21.15901657, 79.07947588 were measured by the project owner on Google Maps. The earlier geocoder point was about 200 m away. The seed has no "verified" status for stops, so coordinate_status stays unverified in the database even though this one was hand-checked.

**Coordinates withheld (stored as NULL, coordinate_status needs_review)**
- Sahara City (R4), Balaji Nagar (R5): geocoded points were 6 to 9 km off the route.
- Sai Mandir (R4): geocoder matched Shri Sai Mandir, Beltarodi, about 5 km south of where the route needs it.
- University Library (R5): geocoded point is about 4.5 km from both neighbouring stops, which are 1.2 km apart. The real university library is about 6 km from Jhansi Rani Chowk. No coordinate fits.
- Dharampeth College (R5): approximate only. The pin is on the college campus, not on a road. The notebook writes this stop as "Subhash Dharampeth Clg"; the name was confirmed on 2026-12-12.

**Known data gaps**
- Only 33 of 94 route-stop rows have coordinates. All 30 coordinates in the seed come from an OpenStreetMap lookup and are unverified.
- Spellings were checked against the notebook photos on 2026-12-12 and the typed lists above were corrected (for example Barakholi, not Butibori; Snehnagar, not Sonegaon; Dhantoli, not Phantoli; Balaji Nagar, not Bajaj Nagar). Minor variants kept as in the seed: Bezonbagh, Uppalwadi, The Hitavada.
- The seed script never clears an existing coordinate. A stop that becomes withheld in code keeps its old location in a database that was already seeded.

## 25. Architecture decision and R4 cross-check (added 2026-12-12)

**Architecture (confirmed by the project owner; do not add technologies outside this table)**

| Component | Technology |
| --- | --- |
| Passenger web app offline assets | Cache Storage |
| Passenger web app offline data | IndexedDB |
| Driver offline GPS collection | SQLite / Room |
| Background GPS tracking | Android Foreground Service |
| Reliable background synchronization | WorkManager |
| Real-time location updates | WebSocket |
| Central database | PostgreSQL |

To settle at the start of Phase 3: whether the driver app is native Android (Room and WorkManager are native Android tools), and whether the Socket.IO server already in the backend is acceptable for the WebSocket layer.

**Route 4 cross-check**
- R4 as written in the notebook matches Moovit's NMPL line 290 (Sadar Police Station / Income Tax Office to Butibori M.I.D.C. Gate) from Morris College T Point to Jamtha, stop for stop, with minor spelling differences. Line 290 continues past Jamtha to Butibori; the notebook route ends at Jamtha.
- The earlier "Butibori" at R4 #20 was a misreading of "Barakholi".
- Moovit is a reference for checking order only. The notebook remains the source.




## 26. Final route data (confirmed by the project owner, 2026-12-12)

- new_routes_spreadsheet.xlsx replaces the notebook transcription as the route source for R1, R2, R4 and R5.
- Row counts: R1 16, R2 18, R4 28, R5 25 = 87 route-stop rows (85 unique stops after merging Liberty and Morris College T Point).
- These seven notebook stops were removed on purpose: Railway Crossing 1 (R1); LIC Chowk and Sai Mandir Clark Town (R2); Sai Mandir, Snehnagar and Barakholi (R4); Jinning Press (R5).
- Stop names follow the spreadsheet.
- Coordinates come from Google Maps and are unverified, except Liberty (owner-measured, §24).
- Coordinates withheld (NULL, needs_review): Moti Mahal (R1), Parsodi (R4), Mahindra Colony (R5), Rajiv Nagar (R5). Each is a clearly wrong geocoder point (generic city point or 8-14 km off the corridor).
- The sheet's distance columns are NOT used: in 41 of 82 legs the straight-line distance exceeds the stated road distance. distance_from_origin_m stays NULL until route geometry exists.
- R5 stop 2 name: [pending owner decision: "University Library" or "college of Agriculture Nagpur Library"].
- Superseded: the 94 / 92 / 30-coordinate counts in §23 and §24, and the withheld-stop list in §24 (Sahara City, Balaji Nagar, Sai Mandir and University Library now have usable data or are removed).
- Routes 3 and 6 are still not supplied.

## 27. Architecture diagram (confirmed by the project owner, 2026-12-12)

This diagram supersedes the first open question in section 25: the driver app is React + Capacitor, not a fully native Android app. The Passenger app is also React + Capacitor. Still open for Phase 3: the Capacitor plugins for background GPS and for SQLite, and whether the existing Socket.IO server is acceptable as the WebSocket layer.

```mermaid
flowchart TB
  D["Driver App<br/>React + Capacitor"] --> S[("SQLite<br/>Offline GPS records")]
  S -->|GPS sync| B["Backend Server<br/>API + WebSocket"]
  B --> DB[("Central Database<br/>Permanent storage")]
  B -->|Live updates| I[("IndexedDB<br/>Offline routes and stops")]
  I --> P["Passenger App<br/>React + Capacitor"]
```

## 28. Route geometry decision (2026-12-12)

- No road geometry (GPX, GeoJSON or KML) is available for R1, R2, R4 or R5.
- The route_shapes table stays empty. A line made by joining stop coordinates is not verified road geometry, and the provisional ETA treats a stored shape as higher-confidence input, so we do not store one.
- If the passenger map needs a line, the app may draw straight segments between consecutive stops at display time, labelled approximate. Nothing is saved to the database.
- The ETA model comes from another team member and was trained on docs/data/new_routes_spreadsheet.xlsx. How it takes distances and coordinates is settled when it is integrated.

## 29. Coordinates stay as in the spreadsheet (2026-12-12)

- The ETA model was trained on docs/data/new_routes_spreadsheet.xlsx. To avoid changing what it sees, stop coordinates are not corrected. They stay exactly as in the spreadsheet.
- Exceptions already in the data: the Liberty stop (owner-measured; the sheet's R2 Liberty Square point was about 1.9 km away) and the four withheld stops (no coordinates, section 26).
- Open question for the ETA model owner: does the model read stop coordinates, or only the distance columns and stop order? If it does not use coordinates, corrections are safe and the review checklist (coordinate_review.xlsx, kept outside the repo) can be done later.
- Known cost: a few stops may appear slightly off on the passenger map.

## 30. ETA model interface and the coordinate rule (2026-12-12; supersedes section 29)

> **Warning (2026-12-12): the answers below conflict with a later, more detailed set and are NOT confirmed. Do not implement the ETA call yet.** The later set says: minute_of_day is minutes since midnight (0 to 1439, so 18:10 is 1090); average_speed is km/h over the last 5 minutes; stop_dwell_time is seconds at the current or last stop (about 15 low, 22 normal, 30 peak, maximum 180); the model takes distance_to_target and stops_to_target and is called once through a Python function eta_to_stop() with the passenger stop name, matched exactly and without a trailing space ("Chinchbhavan"); the model itself never sees stop names. This differs from the request format in the screenshot (next_stop_name, distance_to_next_stop, next_stop_seq). The model owner must confirm which interface is current, and whether the training data was generated by a simulator.

- Rule from the ETA model owner: only the lat and lon values of the spreadsheet may be changed. Stop names, stop numbers, stop order, route numbers and the distance columns stay exactly as in docs/data/new_routes_spreadsheet.xlsx.
- The model does not receive coordinates, so correcting lat and lon does not change what it sees. The coordinate review (coordinate_review.xlsx) may go ahead.
- The ETA model is a separate Python (FastAPI) service. POST /predict_eta with this JSON (example values from the model owner's screenshot):

```json
{
  "route_id": 4,
  "next_stop_name": "Dhantoli",
  "distance_to_next_stop": 2.1,
  "average_speed": 14,
  "current_speed_kmh": 12,
  "traffic_level": "normal",
  "hour_of_day": 11,
  "minute_of_day": 35,
  "day_of_week": 0,
  "stop_dwell_time": 120,
  "next_stop_seq": 4
}
```

- Response: {"ETA": "5.308 Minutes"}. The value is text, so the backend must read the number out of it. It covers the next stop only.
- Answers from the model owner (2026-12-12): minute_of_day is the minute within the hour (0 to 59). day_of_week 0 is Monday and 6 is Sunday. traffic_level is one of low, normal or peak. average_speed is the average speed of the whole route. stop_dwell_time is the total time the bus spends at stops (normally 15 to 20 seconds per stop). distance_to_next_stop is in km from the bus current position. The model can be called directly for a stop 2 or 3 stops ahead, so legs do not need to be added up. The input stop name must be exactly the same as in the spreadsheet.
- Still to confirm with the model owner: (1) whether the model knows "Chinchbhavan " with or without the trailing space; (2) which hours count as peak, normal and low; (3) the average_speed value to use for each route; (4) whether stop_dwell_time is in seconds and covers all the stops between the bus and the target (the example value is 120); (5) which traffic_level to send until a traffic source exists.
- Integration notes: compute hour_of_day, minute_of_day and day_of_week in India time (Asia/Kolkata). JavaScript getDay() has 0 = Sunday, so convert with (getDay() + 6) % 7. Each route stop needs the exact spreadsheet name as its model name, because the database trims names and merges Liberty and Morris College into one stop.
- Integration notes: send stop names exactly as the sheet has them for that route and stop number (the database merges Liberty and Morris College into one stop). The four stops without coordinates have no computed distance, so use the sheet's leg distance. Keep the backend's fallback ETA for when the ETA service is not reachable.