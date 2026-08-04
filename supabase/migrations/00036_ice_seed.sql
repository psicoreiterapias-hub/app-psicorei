-- =============================================================================
-- ICE: Seed catalog — regions, countries, locales, currencies, disclaimer core
-- =============================================================================

INSERT INTO compliance.regions (code, name_key, sort_order) VALUES
  ('LATAM', 'region.latam', 10),
  ('NA',    'region.north_america', 20),
  ('EU',    'region.europe', 30),
  ('GLOBAL','region.global', 99)
ON CONFLICT (code) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Locales
-- ---------------------------------------------------------------------------

INSERT INTO compliance.locales (code, language_code, name_native) VALUES
  ('es',    'es', 'Español'),
  ('en',    'en', 'English'),
  ('pt',    'pt', 'Português'),
  ('pt-BR', 'pt', 'Português (Brasil)'),
  ('fr',    'fr', 'Français'),
  ('de',    'de', 'Deutsch'),
  ('it',    'it', 'Italiano'),
  ('es-MX', 'es', 'Español (México)')
ON CONFLICT (code) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Currencies
-- ---------------------------------------------------------------------------

INSERT INTO compliance.currencies (code, name_key, symbol, decimal_places, stripe_supported) VALUES
  ('USD', 'currency.usd', '$',   2, true),
  ('EUR', 'currency.eur', '€',   2, true),
  ('MXN', 'currency.mxn', '$',   2, true),
  ('COP', 'currency.cop', '$',   0, true),
  ('BOB', 'currency.bob', 'Bs.', 2, true),
  ('CLP', 'currency.clp', '$',   0, true),
  ('ARS', 'currency.ars', '$',   2, true),
  ('GBP', 'currency.gbp', '£',   2, true)
ON CONFLICT (code) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Countries (initial launch set)
-- ---------------------------------------------------------------------------

INSERT INTO compliance.countries (
  code, code_alpha3, region_code, name_key,
  default_locale, default_currency, default_timezone, default_unit_system, is_active
) VALUES
  ('MX', 'MEX', 'LATAM', 'country.mexico',     'es-MX', 'MXN', 'America/Mexico_City',    'metric',   true),
  ('US', 'USA', 'NA',    'country.united_states', 'en', 'USD', 'America/New_York',    'imperial', true),
  ('BO', 'BOL', 'LATAM', 'country.bolivia',    'es',    'BOB', 'America/La_Paz',       'metric',   true),
  ('CO', 'COL', 'LATAM', 'country.colombia',   'es',    'COP', 'America/Bogota',       'metric',   true),
  ('CL', 'CHL', 'LATAM', 'country.chile',      'es',    'CLP', 'America/Santiago',     'metric',   true),
  ('AR', 'ARG', 'LATAM', 'country.argentina',  'es',    'ARS', 'America/Buenos_Aires', 'metric',   true),
  ('GB', 'GBR', 'EU',    'country.united_kingdom', 'en', 'GBP', 'Europe/London',     'metric',   true),
  ('DE', 'DEU', 'EU',    'country.germany',    'de',    'EUR', 'Europe/Berlin',        'metric',   true),
  ('FR', 'FRA', 'EU',    'country.france',     'fr',    'EUR', 'Europe/Paris',         'metric',   true),
  ('IT', 'ITA', 'EU',    'country.italy',      'it',    'EUR', 'Europe/Rome',          'metric',   true),
  ('BR', 'BRA', 'LATAM', 'country.brazil',     'pt-BR', 'USD', 'America/Sao_Paulo',    'metric',   false)
ON CONFLICT (code) DO NOTHING;

-- Country ↔ locale
INSERT INTO compliance.country_locales (country_code, locale_code, is_default) VALUES
  ('MX', 'es-MX', true), ('MX', 'es', false), ('MX', 'en', false),
  ('US', 'en', true), ('US', 'es', false),
  ('BO', 'es', true),
  ('CO', 'es', true),
  ('CL', 'es', true),
  ('AR', 'es', true),
  ('GB', 'en', true),
  ('DE', 'de', true), ('DE', 'en', false),
  ('FR', 'fr', true), ('FR', 'en', false),
  ('IT', 'it', true), ('IT', 'en', false)
ON CONFLICT DO NOTHING;

-- Country ↔ currency
INSERT INTO compliance.country_currencies (country_code, currency_code, is_default) VALUES
  ('MX', 'MXN', true), ('MX', 'USD', false),
  ('US', 'USD', true),
  ('BO', 'BOB', true), ('BO', 'USD', false),
  ('CO', 'COP', true), ('CO', 'USD', false),
  ('CL', 'CLP', true), ('CL', 'USD', false),
  ('AR', 'ARS', true), ('AR', 'USD', false),
  ('GB', 'GBP', true), ('GB', 'EUR', false),
  ('DE', 'EUR', true),
  ('FR', 'EUR', true),
  ('IT', 'EUR', true)
ON CONFLICT DO NOTHING;

-- ---------------------------------------------------------------------------
-- Regional formats
-- ---------------------------------------------------------------------------

INSERT INTO compliance.regional_formats (
  country_code, locale_code, date_format, time_format, datetime_format,
  first_day_of_week, unit_system, currency_display, decimal_separator, thousands_separator
) VALUES
  ('MX', 'es-MX', 'dd/MM/yyyy', '24h', 'dd/MM/yyyy HH:mm', 1, 'metric',  'symbol', '.', ','),
  ('US', 'en',    'MM/dd/yyyy', '12h', 'MM/dd/yyyy h:mm a', 0, 'imperial','symbol', '.', ','),
  ('BO', 'es',    'dd/MM/yyyy', '24h', 'dd/MM/yyyy HH:mm', 1, 'metric',  'symbol', '.', ','),
  ('CO', 'es',    'dd/MM/yyyy', '24h', 'dd/MM/yyyy HH:mm', 1, 'metric',  'symbol', ',', '.'),
  ('CL', 'es',    'dd-MM-yyyy', '24h', 'dd-MM-yyyy HH:mm', 1, 'metric',  'symbol', ',', '.'),
  ('AR', 'es',    'dd/MM/yyyy', '24h', 'dd/MM/yyyy HH:mm', 1, 'metric',  'symbol', ',', '.'),
  ('GB', 'en',    'dd/MM/yyyy', '24h', 'dd/MM/yyyy HH:mm', 1, 'metric',  'symbol', '.', ','),
  ('DE', 'de',    'dd.MM.yyyy', '24h', 'dd.MM.yyyy HH:mm', 1, 'metric',  'symbol', ',', '.'),
  ('FR', 'fr',    'dd/MM/yyyy', '24h', 'dd/MM/yyyy HH:mm', 1, 'metric',  'symbol', ',', ' '),
  ('IT', 'it',    'dd/MM/yyyy', '24h', 'dd/MM/yyyy HH:mm', 1, 'metric',  'symbol', ',', '.')
ON CONFLICT DO NOTHING;

-- ---------------------------------------------------------------------------
-- Immutable disclaimer core (wellness — NOT medical diagnosis)
-- ---------------------------------------------------------------------------

INSERT INTO compliance.disclaimer_core_versions (version, locale_code, body_markdown, body_checksum, is_active)
VALUES (
  1,
  'es',
  E'Esta aplicación tiene fines exclusivamente educativos y de bienestar integral.\n\nNo constituye un diagnóstico médico.\n\nNo sustituye la evaluación de un profesional de la salud.\n\nAnte síntomas persistentes o graves, consulte a un profesional sanitario.',
  encode(digest(
    E'Esta aplicación tiene fines exclusivamente educativos y de bienestar integral.\n\nNo constituye un diagnóstico médico.\n\nNo sustituye la evaluación de un profesional de la salud.\n\nAnte síntomas persistentes o graves, consulte a un profesional sanitario.',
    'sha256'
  ), 'hex'),
  true
),
(
  1,
  'en',
  E'This application is for educational and holistic wellness purposes only.\n\nIt does not provide a medical diagnosis.\n\nIt does not replace evaluation by a qualified health professional.\n\nIf you experience persistent or severe symptoms, consult a healthcare provider.',
  encode(digest(
    E'This application is for educational and holistic wellness purposes only.\n\nIt does not provide a medical diagnosis.\n\nIt does not replace evaluation by a qualified health professional.\n\nIf you experience persistent or severe symptoms, consult a healthcare provider.',
    'sha256'
  ), 'hex'),
  true
)
ON CONFLICT (version, locale_code) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Product features catalog
-- ---------------------------------------------------------------------------

INSERT INTO compliance.product_features (slug, name_key, description, category) VALUES
  ('biomagnetic_evaluation',  'feature.biomagnetic_evaluation',  'Wellness questionnaire — biomagnetic patterns', 'core'),
  ('ayurveda_evaluation',     'feature.ayurveda_evaluation',     'Wellness questionnaire — ayurveda module', 'core'),
  ('therapist_marketplace',   'feature.therapist_marketplace',   'Find verified wellness practitioners', 'marketplace'),
  ('multi_currency_billing',  'feature.multi_currency_billing',  'Localized subscription pricing', 'billing'),
  ('knowledge_importer',      'feature.knowledge_importer',      'Admin KB import panel', 'admin'),
  ('privacy_export',          'feature.privacy_export',          'User data export (GDPR/LGPD)', 'compliance'),
  ('inference_engine',        'feature.inference_engine',        'Pattern matching engine (future)', 'engine')
ON CONFLICT (slug) DO NOTHING;

-- Enable core features for launch countries
INSERT INTO compliance.country_features (country_code, feature_slug, enabled)
SELECT c.code, f.slug, true
FROM compliance.countries c
CROSS JOIN compliance.product_features f
WHERE c.is_active = true
  AND f.slug IN ('biomagnetic_evaluation', 'privacy_export', 'knowledge_importer')
ON CONFLICT DO NOTHING;

-- Inference engine disabled until implemented
INSERT INTO compliance.country_features (country_code, feature_slug, enabled)
SELECT c.code, 'inference_engine', false
FROM compliance.countries c
WHERE c.is_active = true
ON CONFLICT DO NOTHING;

-- ---------------------------------------------------------------------------
-- Engine version registry
-- ---------------------------------------------------------------------------

INSERT INTO compliance.engine_version_registry (engine_type, version_label, description) VALUES
  ('knowledge_base', 'kb-1.0.0', 'Initial published KB schema'),
  ('questionnaire',  'qe-1.0.0', 'Questionnaire engine with plain-language UX'),
  ('inference',      'ie-unreleased', 'Inference engine — not yet deployed')
ON CONFLICT DO NOTHING;

-- ---------------------------------------------------------------------------
-- Default consent requirements (MX example published config)
-- ---------------------------------------------------------------------------

INSERT INTO compliance.country_configs (
  country_code, version, status, consent_requirements, published_at
)
SELECT
  'MX',
  1,
  'published',
  '["terms_of_service","privacy_policy","data_processing"]'::jsonb,
  now()
WHERE EXISTS (SELECT 1 FROM compliance.countries WHERE code = 'MX')
ON CONFLICT (country_code, version) DO NOTHING;
