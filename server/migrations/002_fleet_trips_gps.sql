-- 002: fleet, assignments, trips, append-only GPS history, latest-position read model, ETA
CREATE TABLE drivers (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_code  text NOT NULL UNIQUE,
  full_name      text NOT NULL,
  phone          text UNIQUE,
  password_hash  text NOT NULL,
  status         text NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended','inactive')),
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE buses (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_number   text NOT NULL UNIQUE,
  capacity              integer CHECK (capacity IS NULL OR capacity > 0),
  status                text NOT NULL DEFAULT 'active' CHECK (status IN ('active','maintenance','retired')),
  created_at            timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE driver_assignments (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id    uuid NOT NULL REFERENCES drivers(id),
  bus_id       uuid NOT NULL REFERENCES buses(id),
  route_id     uuid NOT NULL REFERENCES routes(id),
  valid_from   timestamptz NOT NULL,
  valid_until  timestamptz,
  status       text NOT NULL DEFAULT 'active' CHECK (status IN ('active','cancelled','completed')),
  created_at   timestamptz NOT NULL DEFAULT now(),
  CHECK (valid_until IS NULL OR valid_until > valid_from)
);
CREATE INDEX driver_assignments_driver_idx ON driver_assignments (driver_id, valid_from DESC);
CREATE INDEX driver_assignments_bus_idx ON driver_assignments (bus_id, valid_from DESC);
CREATE INDEX driver_assignments_route_idx ON driver_assignments (route_id);

CREATE TABLE trips (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id   uuid NOT NULL REFERENCES driver_assignments(id),
  -- denormalised from the assignment at start time so "one active trip" is enforceable by index
  driver_id       uuid NOT NULL REFERENCES drivers(id),
  bus_id          uuid NOT NULL REFERENCES buses(id),
  route_id        uuid NOT NULL REFERENCES routes(id),
  started_at      timestamptz NOT NULL DEFAULT now(),
  ended_at        timestamptz,
  status          text NOT NULL DEFAULT 'active' CHECK (status IN ('active','completed','cancelled')),
  start_location  geography(Point, 4326),
  end_location    geography(Point, 4326),
  CHECK (ended_at IS NULL OR ended_at >= started_at),
  CHECK ((status = 'active' AND ended_at IS NULL) OR (status <> 'active' AND ended_at IS NOT NULL))
);
-- Operating rule assumed (plan open question): one active trip per bus and per driver.
CREATE UNIQUE INDEX trips_one_active_per_bus    ON trips (bus_id)    WHERE status = 'active';
CREATE UNIQUE INDEX trips_one_active_per_driver ON trips (driver_id) WHERE status = 'active';
CREATE INDEX trips_route_active_idx ON trips (route_id) WHERE status = 'active';
CREATE INDEX trips_assignment_idx ON trips (assignment_id, started_at DESC);

-- Append-only historical source of truth.
CREATE TABLE gps_points (
  id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  trip_id          uuid NOT NULL REFERENCES trips(id),
  client_event_id  uuid NOT NULL,
  recorded_at      timestamptz NOT NULL,           -- device capture time
  received_at      timestamptz NOT NULL DEFAULT now(), -- server receipt time
  location         geography(Point, 4326) NOT NULL,
  accuracy_m       double precision CHECK (accuracy_m IS NULL OR accuracy_m >= 0),
  speed_mps        double precision CHECK (speed_mps IS NULL OR speed_mps >= 0),
  heading_deg      double precision CHECK (heading_deg IS NULL OR (heading_deg >= 0 AND heading_deg < 360)),
  altitude_m       double precision,
  clock_suspect    boolean NOT NULL DEFAULT false,
  UNIQUE (trip_id, client_event_id)                -- idempotency key
);
CREATE INDEX gps_points_trip_time_idx ON gps_points (trip_id, recorded_at);

-- Derived read model: one authoritative latest accepted position per bus.
CREATE TABLE latest_bus_positions (
  bus_id        uuid PRIMARY KEY REFERENCES buses(id),
  trip_id       uuid NOT NULL REFERENCES trips(id),
  gps_point_id  bigint NOT NULL REFERENCES gps_points(id),
  observed_at   timestamptz NOT NULL,
  received_at   timestamptz NOT NULL,
  location      geography(Point, 4326) NOT NULL,
  speed_mps     double precision,
  heading_deg   double precision,
  updated_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX latest_bus_positions_gix ON latest_bus_positions USING GIST (location);
CREATE INDEX latest_bus_positions_trip_idx ON latest_bus_positions (trip_id);

-- Derived prediction snapshot per upcoming stop.
CREATE TABLE bus_stop_etas (
  trip_id             uuid NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  stop_sequence       integer NOT NULL,
  stop_id             uuid NOT NULL REFERENCES stops(id),
  eta_at              timestamptz NOT NULL,
  distance_m          double precision NOT NULL CHECK (distance_m >= 0),
  duration_s          double precision NOT NULL CHECK (duration_s >= 0),
  calculated_at       timestamptz NOT NULL DEFAULT now(),
  source_gps_point_id bigint REFERENCES gps_points(id),
  method              text NOT NULL CHECK (method IN ('live','extrapolated','fallback')),
  confidence          numeric(3,2) NOT NULL CHECK (confidence >= 0 AND confidence <= 1),
  PRIMARY KEY (trip_id, stop_sequence)
);

CREATE TABLE gps_sync_batches (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id          uuid NOT NULL REFERENCES trips(id),
  client_batch_id  uuid NOT NULL,
  first_received_at timestamptz NOT NULL DEFAULT now(),
  last_received_at  timestamptz NOT NULL DEFAULT now(),
  attempts         integer NOT NULL DEFAULT 1,
  accepted_count   integer NOT NULL DEFAULT 0,
  duplicate_count  integer NOT NULL DEFAULT 0,
  rejected_count   integer NOT NULL DEFAULT 0,
  UNIQUE (trip_id, client_batch_id)
);
