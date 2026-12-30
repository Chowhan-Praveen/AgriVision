-- AgriVision AI: Phase 4 schema for historical crop data, satellite classifications, and crop recommendations

CREATE TABLE IF NOT EXISTS historical_crop_data (
    id BIGSERIAL PRIMARY KEY,
    state VARCHAR(100) NOT NULL,
    district VARCHAR(100) NOT NULL,
    mandal VARCHAR(100),
    village VARCHAR(100),
    crop_year INT NOT NULL,
    season VARCHAR(30) NOT NULL,
    crop_name VARCHAR(100) NOT NULL,
    area_hectares DOUBLE PRECISION NOT NULL,
    production_tonnes DOUBLE PRECISION,
    yield_per_acre DOUBLE PRECISION,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    location_point GEOMETRY(Point, 4326),
    data_source VARCHAR(40) NOT NULL DEFAULT 'DEMO_HISTORICAL',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS crop_classifications (
    id BIGSERIAL PRIMARY KEY,
    district VARCHAR(100) NOT NULL,
    mandal VARCHAR(100),
    crop_year INT NOT NULL,
    season VARCHAR(30) NOT NULL,
    predicted_crop VARCHAR(100) NOT NULL,
    area_hectares DOUBLE PRECISION NOT NULL,
    confidence DOUBLE PRECISION NOT NULL,
    observed_date DATE,
    centroid_lat DOUBLE PRECISION,
    centroid_lon DOUBLE PRECISION,
    polygon_geo_json TEXT,
    geom GEOMETRY(MultiPolygon, 4326),
    model_version VARCHAR(60),
    data_source VARCHAR(40) NOT NULL DEFAULT 'DEMO_SATELLITE_PLACEHOLDER',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_hist_crop_region ON historical_crop_data(state, district, crop_year, season);
CREATE INDEX IF NOT EXISTS idx_hist_crop_geom ON historical_crop_data USING GIST (location_point);
CREATE INDEX IF NOT EXISTS idx_crop_cls_region ON crop_classifications(district, crop_year, season);
CREATE INDEX IF NOT EXISTS idx_crop_cls_geom ON crop_classifications USING GIST (geom);
