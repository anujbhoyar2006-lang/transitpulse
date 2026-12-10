-- 001: extensions + transport reference data (stops, routes, ordered route_stops, shapes)
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE stops (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  canonical_name     text NOT NULL,
  -- longitude first, latitude second. NULL until a coordinate exists: never invented.
  location           geography(Point, 4326),
  coordinate_status  text NOT NULL DEFAULT 'missing'
                     CHECK (coordinate_status IN ('missing','unverified','needs_review','verified')),
  status             text NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive')),
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT stops_coord_status_consistent CHECK (
    (coordinate_status <> 'missing' OR location IS NULL)
    AND (location IS NOT NULL OR coordinate_status IN ('missing','needs_review'))
  )
);
CREATE INDEX stops_location_gix ON stops USING GIST (location);
CREATE INDEX stops_name_idx ON stops (lower(canonical_name));

-- Raw source spellings + provenance. Similar names are NOT merged until identity is verified.
CREATE TABLE stop_name_variants (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  stop_id              uuid NOT NULL REFERENCES stops(id) ON DELETE CASCADE,
  source_name          text NOT NULL,
  source               text NOT NULL,
  verification_status  text NOT NULL DEFAULT 'unverified'
                       CHECK (verification_status IN ('unverified','verified','rejected')),
  UNIQUE (stop_id, source_name, source)
);

CREATE TABLE routes (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  route_code           text NOT NULL UNIQUE,
  display_name         text NOT NULL,
  origin_stop_id       uuid NOT NULL REFERENCES stops(id),
  destination_stop_id  uuid NOT NULL REFERENCES stops(id),
  status               text NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive')),
  created_at           timestamptz NOT NULL DEFAULT now(),
  updated_at           timestamptz NOT NULL DEFAULT now(),
  CHECK (origin_stop_id <> destination_stop_id)
);

-- Ordered many-to-many join between routes and stops.
CREATE TABLE route_stops (
  route_id                 uuid NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
  stop_sequence            integer NOT NULL CHECK (stop_sequence >= 1),
  stop_id                  uuid NOT NULL REFERENCES stops(id),
  distance_from_origin_m   double precision CHECK (distance_from_origin_m IS NULL OR distance_from_origin_m >= 0),
  planned_offset_minutes   integer CHECK (planned_offset_minutes IS NULL OR planned_offset_minutes >= 0),
  PRIMARY KEY (route_id, stop_sequence)
);
CREATE INDEX route_stops_stop_idx ON route_stops (stop_id, route_id);

CREATE TABLE route_shapes (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  route_id    uuid NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
  direction   text NOT NULL DEFAULT 'forward',
  geom        geography(LineString, 4326) NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (route_id, direction)
);
CREATE INDEX route_shapes_geom_gix ON route_shapes USING GIST (geom);
