-- AgriVision AI: Phase 3 schema additions for farmer profile, administrative hierarchy, soil data, and field boundaries

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS state VARCHAR(100),
    ADD COLUMN IF NOT EXISTS district VARCHAR(100),
    ADD COLUMN IF NOT EXISTS mandal VARCHAR(100),
    ADD COLUMN IF NOT EXISTS village VARCHAR(100),
    ADD COLUMN IF NOT EXISTS preferred_language VARCHAR(10) DEFAULT 'en';

ALTER TABLE farms
    ADD COLUMN IF NOT EXISTS state VARCHAR(100),
    ADD COLUMN IF NOT EXISTS district VARCHAR(100),
    ADD COLUMN IF NOT EXISTS mandal VARCHAR(100),
    ADD COLUMN IF NOT EXISTS village VARCHAR(100),
    ADD COLUMN IF NOT EXISTS boundary_geo_json VARCHAR(4000),
    ADD COLUMN IF NOT EXISTS water_availability VARCHAR(60),
    ADD COLUMN IF NOT EXISTS irrigation_type VARCHAR(60),
    ADD COLUMN IF NOT EXISTS location_point GEOMETRY(Point, 4326),
    ADD COLUMN IF NOT EXISTS boundary GEOMETRY(Polygon, 4326);

ALTER TABLE fields
    ADD COLUMN IF NOT EXISTS previous_crop VARCHAR(100),
    ADD COLUMN IF NOT EXISTS boundary_geo_json VARCHAR(4000),
    ADD COLUMN IF NOT EXISTS soil_type VARCHAR(80),
    ADD COLUMN IF NOT EXISTS soil_ph DOUBLE PRECISION,
    ADD COLUMN IF NOT EXISTS nitrogen_kg_ha DOUBLE PRECISION,
    ADD COLUMN IF NOT EXISTS phosphorus_kg_ha DOUBLE PRECISION,
    ADD COLUMN IF NOT EXISTS potassium_kg_ha DOUBLE PRECISION,
    ADD COLUMN IF NOT EXISTS water_availability VARCHAR(60),
    ADD COLUMN IF NOT EXISTS irrigation_type VARCHAR(60),
    ADD COLUMN IF NOT EXISTS location_point GEOMETRY(Point, 4326),
    ADD COLUMN IF NOT EXISTS boundary GEOMETRY(Polygon, 4326);

CREATE TABLE IF NOT EXISTS soil_reports (
    id BIGSERIAL PRIMARY KEY,
    field_id BIGINT NOT NULL REFERENCES fields(id) ON DELETE CASCADE,
    report_date DATE,
    soil_type VARCHAR(80),
    soil_ph DOUBLE PRECISION,
    nitrogen_kg_ha DOUBLE PRECISION,
    phosphorus_kg_ha DOUBLE PRECISION,
    potassium_kg_ha DOUBLE PRECISION,
    organic_carbon_pct DOUBLE PRECISION,
    file_url VARCHAR(500),
    source VARCHAR(40) DEFAULT 'FARMER_ENTERED',
    notes VARCHAR(1000),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_farms_location_point ON farms USING GIST (location_point);
CREATE INDEX IF NOT EXISTS idx_farms_boundary ON farms USING GIST (boundary);
CREATE INDEX IF NOT EXISTS idx_fields_location_point ON fields USING GIST (location_point);
CREATE INDEX IF NOT EXISTS idx_fields_boundary ON fields USING GIST (boundary);
CREATE INDEX IF NOT EXISTS idx_soil_reports_field_id ON soil_reports(field_id);
