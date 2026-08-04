-- =============================================================================
-- ICE: Internationalization & Compliance Engine — schema and enums
-- =============================================================================

CREATE SCHEMA IF NOT EXISTS compliance;

COMMENT ON SCHEMA compliance IS
  'Internationalization & Compliance Engine (ICE): geography, locale, legal, consent, feature rollout';

GRANT USAGE ON SCHEMA compliance TO postgres, authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------

CREATE TYPE compliance.unit_system AS ENUM ('metric', 'imperial');

CREATE TYPE compliance.time_format AS ENUM ('12h', '24h');

CREATE TYPE compliance.currency_display AS ENUM ('symbol', 'code', 'symbol_code');

CREATE TYPE compliance.document_type AS ENUM (
  'terms',
  'privacy',
  'data_processing',
  'cookie',
  'marketing',
  'wellness_disclaimer'
);

CREATE TYPE compliance.document_status AS ENUM ('draft', 'published', 'superseded');

CREATE TYPE compliance.disclaimer_slug AS ENUM (
  'evaluation_start',
  'evaluation_progress',
  'results_summary',
  'recommendation_card',
  'therapist_booking',
  'app_footer',
  'registration'
);

CREATE TYPE compliance.disclaimer_display_mode AS ENUM (
  'banner',
  'modal',
  'inline',
  'footer'
);

CREATE TYPE compliance.consent_type AS ENUM (
  'terms_of_service',
  'privacy_policy',
  'data_processing',
  'marketing_email',
  'marketing_push',
  'analytics',
  'therapist_data_share'
);

CREATE TYPE compliance.consent_action AS ENUM ('granted', 'revoked');

CREATE TYPE compliance.consent_source AS ENUM (
  'registration',
  'settings',
  'reaccept_flow',
  'api',
  'admin'
);

CREATE TYPE compliance.consent_status AS ENUM (
  'pending',
  'complete',
  'reaccept_required'
);

CREATE TYPE compliance.privacy_request_type AS ENUM (
  'export',
  'delete',
  'rectify',
  'restrict_processing'
);

CREATE TYPE compliance.privacy_request_status AS ENUM (
  'pending',
  'processing',
  'completed',
  'rejected',
  'cancelled'
);

CREATE TYPE compliance.config_status AS ENUM ('draft', 'published', 'archived');

CREATE TYPE compliance.feature_rollout_scope AS ENUM ('global', 'country');

CREATE TYPE compliance.subdivision_type AS ENUM (
  'state',
  'province',
  'department',
  'region',
  'territory',
  'district',
  'other'
);

CREATE TYPE compliance.therapist_modality AS ENUM ('online', 'in_person');

CREATE TYPE compliance.certification_status AS ENUM (
  'pending',
  'verified',
  'suspended',
  'revoked'
);

CREATE TYPE compliance.language_proficiency AS ENUM (
  'native',
  'fluent',
  'conversational',
  'basic'
);

COMMENT ON TYPE compliance.consent_type IS
  'Wellness platform consents — not medical treatment consent';
