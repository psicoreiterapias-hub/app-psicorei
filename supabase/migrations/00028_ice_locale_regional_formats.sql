-- =============================================================================
-- ICE: Locales, currencies, regional formatting
-- =============================================================================

CREATE TABLE compliance.locales (
  code          TEXT PRIMARY KEY,
  language_code TEXT NOT NULL,
  name_native   TEXT NOT NULL,
  direction     TEXT NOT NULL DEFAULT 'ltr' CHECK (direction IN ('ltr', 'rtl')),
  is_active     BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE compliance.locales IS
  'BCP 47 locale tags: es, en, pt-BR, es-MX, fr, de, it';

CREATE TRIGGER locales_set_updated_at
  BEFORE UPDATE ON compliance.locales
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------

CREATE TABLE compliance.currencies (
  code            CHAR(3) PRIMARY KEY,
  name_key        TEXT NOT NULL,
  symbol          TEXT NOT NULL,
  decimal_places  INT NOT NULL DEFAULT 2 CHECK (decimal_places BETWEEN 0 AND 4),
  stripe_supported BOOLEAN NOT NULL DEFAULT false,
  is_active       BOOLEAN NOT NULL DEFAULT true,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER currencies_set_updated_at
  BEFORE UPDATE ON compliance.currencies
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------

CREATE TABLE compliance.country_locales (
  country_code  CHAR(2) NOT NULL REFERENCES compliance.countries(code) ON DELETE CASCADE,
  locale_code   TEXT NOT NULL REFERENCES compliance.locales(code) ON DELETE CASCADE,
  is_default    BOOLEAN NOT NULL DEFAULT false,
  is_active     BOOLEAN NOT NULL DEFAULT true,
  PRIMARY KEY (country_code, locale_code)
);

CREATE UNIQUE INDEX idx_country_locales_one_default
  ON compliance.country_locales (country_code)
  WHERE is_default = true;

-- ---------------------------------------------------------------------------

CREATE TABLE compliance.country_currencies (
  country_code    CHAR(2) NOT NULL REFERENCES compliance.countries(code) ON DELETE CASCADE,
  currency_code   CHAR(3) NOT NULL REFERENCES compliance.currencies(code) ON DELETE CASCADE,
  is_default      BOOLEAN NOT NULL DEFAULT false,
  is_active       BOOLEAN NOT NULL DEFAULT true,
  PRIMARY KEY (country_code, currency_code)
);

CREATE UNIQUE INDEX idx_country_currencies_one_default
  ON compliance.country_currencies (country_code)
  WHERE is_default = true;

-- ---------------------------------------------------------------------------
-- Regional formatting: date, time, numbers, units (country + optional locale)
-- ---------------------------------------------------------------------------

CREATE TABLE compliance.regional_formats (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code            CHAR(2) NOT NULL REFERENCES compliance.countries(code) ON DELETE CASCADE,
  locale_code             TEXT REFERENCES compliance.locales(code) ON DELETE CASCADE,
  date_format             TEXT NOT NULL DEFAULT 'yyyy-MM-dd',
  time_format             compliance.time_format NOT NULL DEFAULT '24h',
  datetime_format         TEXT NOT NULL DEFAULT 'yyyy-MM-dd HH:mm',
  first_day_of_week       INT NOT NULL DEFAULT 1 CHECK (first_day_of_week BETWEEN 0 AND 6),
  unit_system             compliance.unit_system NOT NULL DEFAULT 'metric',
  currency_display        compliance.currency_display NOT NULL DEFAULT 'symbol',
  decimal_separator       TEXT NOT NULL DEFAULT '.',
  thousands_separator     TEXT NOT NULL DEFAULT ',',
  measurement_system_label TEXT,
  is_active               BOOLEAN NOT NULL DEFAULT true,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE NULLS NOT DISTINCT (country_code, locale_code)
);

CREATE INDEX idx_regional_formats_country
  ON compliance.regional_formats (country_code);

CREATE TRIGGER regional_formats_set_updated_at
  BEFORE UPDATE ON compliance.regional_formats
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE compliance.regional_formats IS
  'Locale-aware regional settings; locale_code NULL = country default';
COMMENT ON COLUMN compliance.regional_formats.date_format IS
  'ICU-compatible pattern (e.g. dd/MM/yyyy, MM/dd/yyyy)';
COMMENT ON COLUMN compliance.regional_formats.unit_system IS
  'metric or imperial for wellness measurements displayed to user';

-- ---------------------------------------------------------------------------
-- Admin-editable UI translations (legal copy uses separate tables)
-- ---------------------------------------------------------------------------

CREATE TABLE compliance.translations (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  namespace     TEXT NOT NULL,
  key           TEXT NOT NULL,
  locale_code   TEXT NOT NULL REFERENCES compliance.locales(code) ON DELETE CASCADE,
  country_code  CHAR(2) REFERENCES compliance.countries(code) ON DELETE CASCADE,
  value         TEXT NOT NULL,
  version       INT NOT NULL DEFAULT 1,
  is_active     BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE NULLS NOT DISTINCT (namespace, key, locale_code, country_code)
);

CREATE INDEX idx_translations_lookup
  ON compliance.translations (namespace, key, locale_code, country_code)
  WHERE is_active = true;

CREATE TRIGGER translations_set_updated_at
  BEFORE UPDATE ON compliance.translations
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();
