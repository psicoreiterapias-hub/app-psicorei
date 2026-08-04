-- =============================================================================
-- ICE: Extend public.profiles with international registration fields
-- =============================================================================

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS country_code CHAR(2) REFERENCES compliance.countries(code),
  ADD COLUMN IF NOT EXISTS subdivision_id UUID REFERENCES compliance.country_subdivisions(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS city_id UUID REFERENCES compliance.cities(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS preferred_locale TEXT,
  ADD COLUMN IF NOT EXISTS preferred_currency CHAR(3) REFERENCES compliance.currencies(code),
  ADD COLUMN IF NOT EXISTS unit_system compliance.unit_system,
  ADD COLUMN IF NOT EXISTS date_format_override TEXT,
  ADD COLUMN IF NOT EXISTS registration_ip_hash TEXT,
  ADD COLUMN IF NOT EXISTS consent_status compliance.consent_status NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS privacy_settings JSONB NOT NULL DEFAULT '{}'::jsonb;

CREATE INDEX IF NOT EXISTS idx_profiles_country ON public.profiles (country_code);
CREATE INDEX IF NOT EXISTS idx_profiles_consent_status ON public.profiles (consent_status);

COMMENT ON COLUMN public.profiles.preferred_locale IS
  'BCP 47 override; falls back to profiles.locale';
COMMENT ON COLUMN public.profiles.consent_status IS
  'ICE compliance gate cache — pending until required consents granted';

-- Sync legacy locale/timezone defaults when country is set
CREATE OR REPLACE FUNCTION compliance.apply_profile_country_defaults()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = compliance, public
AS $$
DECLARE
  v_country compliance.countries%ROWTYPE;
  v_format compliance.regional_formats%ROWTYPE;
BEGIN
  IF NEW.country_code IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT * INTO v_country FROM compliance.countries WHERE code = NEW.country_code;
  IF NOT FOUND THEN
    RETURN NEW;
  END IF;

  IF NEW.preferred_locale IS NULL THEN
    NEW.preferred_locale := v_country.default_locale;
  END IF;

  IF NEW.locale IS NULL OR NEW.locale = 'es' THEN
    NEW.locale := split_part(COALESCE(NEW.preferred_locale, v_country.default_locale), '-', 1);
  END IF;

  IF NEW.timezone IS NULL OR NEW.timezone = 'America/Mexico_City' THEN
    NEW.timezone := v_country.default_timezone;
  END IF;

  IF NEW.preferred_currency IS NULL THEN
    NEW.preferred_currency := v_country.default_currency;
  END IF;

  IF NEW.unit_system IS NULL THEN
    NEW.unit_system := v_country.default_unit_system;
  END IF;

  SELECT * INTO v_format
  FROM compliance.regional_formats rf
  WHERE rf.country_code = NEW.country_code
    AND rf.is_active = true
    AND (rf.locale_code = NEW.preferred_locale OR rf.locale_code IS NULL)
  ORDER BY CASE WHEN rf.locale_code = NEW.preferred_locale THEN 0 ELSE 1 END
  LIMIT 1;

  IF v_format IS NOT NULL AND NEW.date_format_override IS NULL THEN
    NEW.date_format_override := v_format.date_format;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_apply_country_defaults ON public.profiles;
CREATE TRIGGER profiles_apply_country_defaults
  BEFORE INSERT OR UPDATE OF country_code, preferred_locale ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION compliance.apply_profile_country_defaults();

-- Billing context on subscriptions
ALTER TABLE public.user_subscriptions
  ADD COLUMN IF NOT EXISTS billing_country CHAR(2) REFERENCES compliance.countries(code),
  ADD COLUMN IF NOT EXISTS billing_currency CHAR(3) REFERENCES compliance.currencies(code);
