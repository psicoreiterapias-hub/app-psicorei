-- =============================================================================
-- ICE: Product features, country_features, feature_flags (gradual rollout)
-- Note: public.feature_flags remains for plan/premium gating (00004).
--       compliance.* tables govern geographic and rollout toggles.
-- =============================================================================

CREATE TABLE compliance.product_features (
  slug          TEXT PRIMARY KEY,
  name_key      TEXT NOT NULL,
  description   TEXT,
  category      TEXT NOT NULL DEFAULT 'product',
  is_active     BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE compliance.product_features IS
  'Catalog of togglable product capabilities (therapist_marketplace, ayurveda_module, etc.)';

CREATE TRIGGER product_features_set_updated_at
  BEFORE UPDATE ON compliance.product_features
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Hard enable/disable per country — no code deploy required
-- ---------------------------------------------------------------------------

CREATE TABLE compliance.country_features (
  country_code  CHAR(2) NOT NULL REFERENCES compliance.countries(code) ON DELETE CASCADE,
  feature_slug  TEXT NOT NULL REFERENCES compliance.product_features(slug) ON DELETE CASCADE,
  enabled       BOOLEAN NOT NULL DEFAULT false,
  config        JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_by    UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (country_code, feature_slug)
);

CREATE INDEX idx_country_features_enabled
  ON compliance.country_features (country_code, feature_slug)
  WHERE enabled = true;

CREATE TRIGGER country_features_set_updated_at
  BEFORE UPDATE ON compliance.country_features
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE compliance.country_features IS
  'Country-level feature switches — admin panel, no code changes';

-- ---------------------------------------------------------------------------
-- Gradual rollout flags (global or per-country)
-- ---------------------------------------------------------------------------

CREATE TABLE compliance.feature_flags (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  feature_slug        TEXT NOT NULL REFERENCES compliance.product_features(slug) ON DELETE CASCADE,
  scope               compliance.feature_rollout_scope NOT NULL DEFAULT 'global',
  country_code        CHAR(2) REFERENCES compliance.countries(code) ON DELETE CASCADE,
  enabled             BOOLEAN NOT NULL DEFAULT false,
  rollout_percentage  INT NOT NULL DEFAULT 0 CHECK (rollout_percentage BETWEEN 0 AND 100),
  starts_at           TIMESTAMPTZ,
  ends_at             TIMESTAMPTZ,
  config              JSONB NOT NULL DEFAULT '{}'::jsonb,
  description         TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (
    (scope = 'global' AND country_code IS NULL)
    OR (scope = 'country' AND country_code IS NOT NULL)
  )
);

CREATE UNIQUE INDEX idx_feature_flags_global_slug
  ON compliance.feature_flags (feature_slug)
  WHERE scope = 'global';

CREATE UNIQUE INDEX idx_feature_flags_country_slug
  ON compliance.feature_flags (feature_slug, country_code)
  WHERE scope = 'country';

CREATE TRIGGER feature_flags_set_updated_at
  BEFORE UPDATE ON compliance.feature_flags
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE compliance.feature_flags IS
  'Gradual rollout (%), global or per-country; complements country_features hard switch';

-- ---------------------------------------------------------------------------
-- Resolver: is feature available for user in country?
-- Uses: country_features.enabled AND rollout percentage (deterministic hash)
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION compliance.is_feature_enabled(
  p_feature_slug TEXT,
  p_country_code CHAR(2),
  p_user_id UUID DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = compliance, public
AS $$
DECLARE
  v_country_enabled BOOLEAN;
  v_flag RECORD;
  v_bucket INT;
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM compliance.product_features
    WHERE slug = p_feature_slug AND is_active = true
  ) THEN
    RETURN false;
  END IF;

  SELECT cf.enabled INTO v_country_enabled
  FROM compliance.country_features cf
  WHERE cf.country_code = p_country_code
    AND cf.feature_slug = p_feature_slug;

  IF v_country_enabled IS NOT NULL AND v_country_enabled = false THEN
    RETURN false;
  END IF;

  IF v_country_enabled IS NULL THEN
    RETURN false;
  END IF;

  SELECT ff.enabled, ff.rollout_percentage
  INTO v_flag
  FROM compliance.feature_flags ff
  WHERE ff.feature_slug = p_feature_slug
    AND ff.enabled = true
    AND (ff.starts_at IS NULL OR ff.starts_at <= now())
    AND (ff.ends_at IS NULL OR ff.ends_at > now())
    AND (
      (ff.scope = 'global')
      OR (ff.scope = 'country' AND ff.country_code = p_country_code)
    )
  ORDER BY CASE WHEN ff.scope = 'country' THEN 0 ELSE 1 END
  LIMIT 1;

  IF v_flag IS NULL THEN
    RETURN true;
  END IF;

  IF v_flag.rollout_percentage >= 100 THEN
    RETURN true;
  END IF;

  IF v_flag.rollout_percentage <= 0 THEN
    RETURN false;
  END IF;

  IF p_user_id IS NULL THEN
    RETURN v_flag.rollout_percentage >= 50;
  END IF;

  v_bucket := abs(hashtext(p_user_id::text || p_feature_slug)) % 100;
  RETURN v_bucket < v_flag.rollout_percentage;
END;
$$;

GRANT EXECUTE ON FUNCTION compliance.is_feature_enabled TO authenticated, service_role;
