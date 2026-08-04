-- =============================================================================
-- ICE: Row Level Security
-- =============================================================================

ALTER TABLE compliance.regions ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance.countries ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance.country_subdivisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance.cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance.locales ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance.currencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance.country_locales ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance.country_currencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance.regional_formats ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance.translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance.disclaimer_core_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance.disclaimer_regional_supplements ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance.legal_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance.country_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance.user_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance.privacy_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance.account_deletions ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance.plan_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance.product_features ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance.country_features ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance.feature_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance.engine_version_registry ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance.therapist_country_rules ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.therapist_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.therapist_languages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.therapist_specialties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.therapist_service_areas ENABLE ROW LEVEL SECURITY;

-- Catalog tables: read for authenticated, write admin only
DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'compliance.regions',
    'compliance.countries',
    'compliance.country_subdivisions',
    'compliance.cities',
    'compliance.locales',
    'compliance.currencies',
    'compliance.country_locales',
    'compliance.country_currencies',
    'compliance.regional_formats',
    'compliance.translations',
    'compliance.country_configs',
    'compliance.product_features',
    'compliance.country_features',
    'compliance.feature_flags',
    'compliance.engine_version_registry',
    'compliance.therapist_country_rules',
    'compliance.plan_prices'
  ]
  LOOP
    EXECUTE format(
      'CREATE POLICY %I ON %s FOR SELECT TO authenticated USING (true)',
      replace(t, '.', '_') || '_select',
      t
    );
    EXECUTE format(
      'CREATE POLICY %I ON %s FOR ALL TO authenticated USING (public.is_psicorei_admin()) WITH CHECK (public.is_psicorei_admin())',
      replace(t, '.', '_') || '_admin',
      t
    );
  END LOOP;
END $$;

-- User consents: own read/insert; admin audit
CREATE POLICY user_consents_select_own ON compliance.user_consents
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_psicorei_admin());

CREATE POLICY user_consents_insert_own ON compliance.user_consents
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Privacy requests: own CRUD; admin manage
CREATE POLICY privacy_requests_own ON compliance.privacy_requests
  FOR ALL TO authenticated
  USING (user_id = auth.uid() OR public.is_psicorei_admin())
  WITH CHECK (user_id = auth.uid() OR public.is_psicorei_admin());

CREATE POLICY account_deletions_own ON compliance.account_deletions
  FOR ALL TO authenticated
  USING (user_id = auth.uid() OR public.is_psicorei_admin())
  WITH CHECK (user_id = auth.uid() OR public.is_psicorei_admin());

-- Therapist profiles
CREATE POLICY therapist_profiles_public_read ON public.therapist_profiles
  FOR SELECT TO authenticated
  USING (
    certification_status = 'verified'
    OR user_id = auth.uid()
    OR public.is_psicorei_admin()
  );

CREATE POLICY therapist_profiles_own_write ON public.therapist_profiles
  FOR ALL TO authenticated
  USING (user_id = auth.uid() OR public.is_psicorei_admin())
  WITH CHECK (user_id = auth.uid() OR public.is_psicorei_admin());

CREATE POLICY therapist_languages_own ON public.therapist_languages
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.therapist_profiles tp
      WHERE tp.id = therapist_id AND (tp.user_id = auth.uid() OR public.is_psicorei_admin())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.therapist_profiles tp
      WHERE tp.id = therapist_id AND (tp.user_id = auth.uid() OR public.is_psicorei_admin())
    )
  );

CREATE POLICY therapist_specialties_own ON public.therapist_specialties
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.therapist_profiles tp
      WHERE tp.id = therapist_id AND (tp.user_id = auth.uid() OR public.is_psicorei_admin())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.therapist_profiles tp
      WHERE tp.id = therapist_id AND (tp.user_id = auth.uid() OR public.is_psicorei_admin())
    )
  );

CREATE POLICY therapist_service_areas_own ON public.therapist_service_areas
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.therapist_profiles tp
      WHERE tp.id = therapist_id AND (tp.user_id = auth.uid() OR public.is_psicorei_admin())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.therapist_profiles tp
      WHERE tp.id = therapist_id AND (tp.user_id = auth.uid() OR public.is_psicorei_admin())
    )
  );

-- Published legal docs readable by anon for registration
CREATE POLICY legal_documents_public_published ON compliance.legal_documents
  FOR SELECT TO anon, authenticated
  USING (status = 'published');

CREATE POLICY disclaimer_core_public_read ON compliance.disclaimer_core_versions
  FOR SELECT TO anon, authenticated
  USING (is_active = true);

CREATE POLICY disclaimer_core_admin_insert ON compliance.disclaimer_core_versions
  FOR INSERT TO authenticated
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY disclaimer_supplements_public_read ON compliance.disclaimer_regional_supplements
  FOR SELECT TO anon, authenticated
  USING (is_active = true);

CREATE POLICY disclaimer_supplements_admin ON compliance.disclaimer_regional_supplements
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY legal_documents_admin ON compliance.legal_documents
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

-- Service role full access on compliance schema
GRANT SELECT ON ALL TABLES IN SCHEMA compliance TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA compliance TO service_role;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA compliance TO service_role;

GRANT SELECT ON public.therapist_profiles TO authenticated;
GRANT SELECT ON public.therapist_languages TO authenticated;
GRANT SELECT ON public.therapist_specialties TO authenticated;
GRANT SELECT ON public.therapist_service_areas TO authenticated;
