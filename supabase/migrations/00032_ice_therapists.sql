-- =============================================================================
-- ICE: International therapist directory
-- =============================================================================

CREATE TABLE public.therapist_profiles (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  display_name          TEXT NOT NULL,
  country_code          CHAR(2) NOT NULL REFERENCES compliance.countries(code),
  subdivision_id        UUID REFERENCES compliance.country_subdivisions(id) ON DELETE SET NULL,
  city_id               UUID REFERENCES compliance.cities(id) ON DELETE SET NULL,
  timezone              TEXT NOT NULL DEFAULT 'UTC',
  bio                   TEXT,
  modalities            compliance.therapist_modality[] NOT NULL DEFAULT '{online}',
  certification_status  compliance.certification_status NOT NULL DEFAULT 'pending',
  certification_notes   TEXT,
  average_rating        NUMERIC(3, 2) NOT NULL DEFAULT 0 CHECK (average_rating BETWEEN 0 AND 5),
  rating_count          INT NOT NULL DEFAULT 0 CHECK (rating_count >= 0),
  is_accepting_clients  BOOLEAN NOT NULL DEFAULT false,
  metadata              JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_therapist_profiles_country ON public.therapist_profiles (country_code);
CREATE INDEX idx_therapist_profiles_listed
  ON public.therapist_profiles (country_code, certification_status, is_accepting_clients)
  WHERE certification_status = 'verified' AND is_accepting_clients = true;

CREATE TRIGGER therapist_profiles_set_updated_at
  BEFORE UPDATE ON public.therapist_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE public.therapist_profiles IS
  'Public therapist marketplace profile — separate from user_roles.therapist';

-- ---------------------------------------------------------------------------

CREATE TABLE public.therapist_languages (
  therapist_id    UUID NOT NULL REFERENCES public.therapist_profiles(id) ON DELETE CASCADE,
  locale_code     TEXT NOT NULL REFERENCES compliance.locales(code) ON DELETE CASCADE,
  proficiency     compliance.language_proficiency NOT NULL DEFAULT 'fluent',
  PRIMARY KEY (therapist_id, locale_code)
);

-- ---------------------------------------------------------------------------

CREATE TABLE public.therapist_specialties (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_id    UUID NOT NULL REFERENCES public.therapist_profiles(id) ON DELETE CASCADE,
  specialty_slug  TEXT NOT NULL,
  label_key       TEXT NOT NULL,
  UNIQUE (therapist_id, specialty_slug)
);

COMMENT ON COLUMN public.therapist_specialties.label_key IS
  'i18n key — e.g. therapist.specialty.biomagnetism';

-- ---------------------------------------------------------------------------

CREATE TABLE public.therapist_service_areas (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_id    UUID NOT NULL REFERENCES public.therapist_profiles(id) ON DELETE CASCADE,
  country_code    CHAR(2) NOT NULL REFERENCES compliance.countries(code),
  subdivision_id  UUID REFERENCES compliance.country_subdivisions(id) ON DELETE SET NULL,
  city_id         UUID REFERENCES compliance.cities(id) ON DELETE SET NULL,
  UNIQUE NULLS NOT DISTINCT (therapist_id, country_code, subdivision_id, city_id)
);

-- ---------------------------------------------------------------------------

CREATE TABLE compliance.therapist_country_rules (
  country_code            CHAR(2) PRIMARY KEY REFERENCES compliance.countries(code) ON DELETE CASCADE,
  requires_verification   BOOLEAN NOT NULL DEFAULT true,
  allowed_modalities      compliance.therapist_modality[] NOT NULL DEFAULT '{online}',
  disclaimer_slug         compliance.disclaimer_slug NOT NULL DEFAULT 'therapist_booking',
  metadata                JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER therapist_country_rules_set_updated_at
  BEFORE UPDATE ON compliance.therapist_country_rules
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();
