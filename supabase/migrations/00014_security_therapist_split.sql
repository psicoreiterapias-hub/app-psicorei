-- =============================================================================
-- Psicorei: RLS policies — biomagnetic_therapist_extensions
-- =============================================================================

CREATE POLICY biomagnetic_therapist_ext_select ON public.biomagnetic_therapist_extensions
  FOR SELECT TO authenticated
  USING (public.is_admin_or_therapist());

CREATE POLICY biomagnetic_therapist_ext_admin_write ON public.biomagnetic_therapist_extensions
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

GRANT SELECT ON public.biomagnetic_therapist_extensions TO authenticated;
