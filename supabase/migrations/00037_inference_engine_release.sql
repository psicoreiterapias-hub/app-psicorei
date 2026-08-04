-- =============================================================================
-- Phase 6: Inference Engine release (ie-1.0.0)
-- Public RPC wrapper for ICE feature resolution from app layer
-- =============================================================================

INSERT INTO compliance.engine_version_registry (engine_type, version_label, description, is_active)
VALUES (
  'inference',
  'ie-1.0.0',
  'Pattern matching engine — symptom→pattern→pairs→recommendations',
  true
)
ON CONFLICT (engine_type, version_label) DO UPDATE
SET
  description = EXCLUDED.description,
  is_active = EXCLUDED.is_active;

UPDATE compliance.engine_version_registry
SET is_active = false
WHERE engine_type = 'inference'
  AND version_label = 'ie-unreleased';

-- Bridge RPC for PostgREST (compliance schema functions are not auto-exposed)
CREATE OR REPLACE FUNCTION public.is_feature_enabled(
  p_feature_slug TEXT,
  p_country_code CHAR(2),
  p_user_id UUID DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = compliance, public
AS $$
  SELECT compliance.is_feature_enabled(p_feature_slug, p_country_code, p_user_id);
$$;

GRANT EXECUTE ON FUNCTION public.is_feature_enabled TO authenticated, service_role;

COMMENT ON FUNCTION public.is_feature_enabled IS
  'ICE feature gate — wraps compliance.is_feature_enabled for Supabase RPC';
