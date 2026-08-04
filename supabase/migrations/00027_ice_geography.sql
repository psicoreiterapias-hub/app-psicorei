-- =============================================================================
-- ICE: Geography — Region → Country → Subdivision → City
-- =============================================================================

CREATE TABLE compliance.regions (
  code        TEXT PRIMARY KEY,
  name_key    TEXT NOT NULL,
  sort_order  INT NOT NULL DEFAULT 0,
  is_active   BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE compliance.regions IS
  'Macro-regions for analytics and admin grouping (LATAM, NA, EU, etc.)';

CREATE TRIGGER regions_set_updated_at
  BEFORE UPDATE ON compliance.regions
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------

CREATE TABLE compliance.countries (
  code              CHAR(2) PRIMARY KEY,
  code_alpha3       CHAR(3) NOT NULL UNIQUE,
  region_code       TEXT NOT NULL REFERENCES compliance.regions(code),
  name_key          TEXT NOT NULL,
  default_locale    TEXT NOT NULL DEFAULT 'en',
  default_currency  CHAR(3) NOT NULL DEFAULT 'USD',
  default_timezone  TEXT NOT NULL DEFAULT 'UTC',
  default_unit_system compliance.unit_system NOT NULL DEFAULT 'metric',
  is_active         BOOLEAN NOT NULL DEFAULT false,
  metadata          JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_countries_region ON compliance.countries (region_code);
CREATE INDEX idx_countries_active ON compliance.countries (is_active) WHERE is_active = true;

CREATE TRIGGER countries_set_updated_at
  BEFORE UPDATE ON compliance.countries
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE compliance.countries IS
  'ISO 3166-1 alpha-2 countries; enable via is_active without code deploy';

-- ---------------------------------------------------------------------------

CREATE TABLE compliance.country_subdivisions (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code  CHAR(2) NOT NULL REFERENCES compliance.countries(code) ON DELETE CASCADE,
  code          TEXT NOT NULL,
  name_key      TEXT NOT NULL,
  subdivision_type compliance.subdivision_type NOT NULL DEFAULT 'state',
  timezone      TEXT,
  is_active     BOOLEAN NOT NULL DEFAULT true,
  metadata      JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (country_code, code)
);

CREATE INDEX idx_country_subdivisions_country
  ON compliance.country_subdivisions (country_code, name_key);

CREATE TRIGGER country_subdivisions_set_updated_at
  BEFORE UPDATE ON compliance.country_subdivisions
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE compliance.country_subdivisions IS
  'States, provinces, departments — ISO 3166-2 style codes per country';

-- ---------------------------------------------------------------------------

CREATE TABLE compliance.cities (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code    CHAR(2) NOT NULL REFERENCES compliance.countries(code) ON DELETE CASCADE,
  subdivision_id  UUID REFERENCES compliance.country_subdivisions(id) ON DELETE SET NULL,
  name_key        TEXT NOT NULL,
  name_default    TEXT NOT NULL,
  timezone        TEXT,
  latitude        NUMERIC(9, 6),
  longitude       NUMERIC(9, 6),
  is_active       BOOLEAN NOT NULL DEFAULT true,
  metadata        JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_cities_country ON compliance.cities (country_code);
CREATE INDEX idx_cities_subdivision ON compliance.cities (subdivision_id);
CREATE INDEX idx_cities_name ON compliance.cities (country_code, name_default);

CREATE TRIGGER cities_set_updated_at
  BEFORE UPDATE ON compliance.cities
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE compliance.cities IS
  'City catalog for therapist service areas and future geo analytics';
