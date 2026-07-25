-- =============================================================================
-- Psicorei: Row Level Security — Enable + Policies
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Enable RLS on all tables
-- ---------------------------------------------------------------------------

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usage_quotas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feature_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_feature_overrides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biomagnetic_questionnaires ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biomagnetic_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biomagnetic_evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biomagnetic_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biomagnetic_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biomagnetic_therapist_extensions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ayurveda_evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ayurveda_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ayurveda_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_wellness_timeline ENABLE ROW LEVEL SECURITY;

ALTER TABLE knowledge.kb_import_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge.kb_wellness_area_mappings ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge.kb_symptoms ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge.kb_wellness_patterns ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge.kb_symptom_pattern_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge.kb_biomagnetic_pairs ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge.kb_user_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge.kb_pattern_recommendation_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge.kb_doshas ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge.kb_dosha_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge.kb_dosha_states ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge.kb_ayurveda_foods ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge.kb_ayurveda_habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge.kb_ayurveda_recommendation_rules ENABLE ROW LEVEL SECURITY;

ALTER TABLE admin.audit_logs ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- PROFILES
-- ---------------------------------------------------------------------------

CREATE POLICY profiles_select_own ON public.profiles
  FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.is_admin_or_therapist());

CREATE POLICY profiles_update_own ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY profiles_admin_all ON public.profiles
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

-- ---------------------------------------------------------------------------
-- USER ROLES
-- ---------------------------------------------------------------------------

CREATE POLICY user_roles_select_own ON public.user_roles
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_psicorei_admin());

CREATE POLICY user_roles_admin_manage ON public.user_roles
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

-- ---------------------------------------------------------------------------
-- SUBSCRIPTIONS
-- ---------------------------------------------------------------------------

CREATE POLICY subscription_plans_select_all ON public.subscription_plans
  FOR SELECT TO authenticated
  USING (is_active = true OR public.is_psicorei_admin());

CREATE POLICY subscription_plans_admin ON public.subscription_plans
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY user_subscriptions_select_own ON public.user_subscriptions
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_psicorei_admin());

CREATE POLICY user_subscriptions_admin ON public.user_subscriptions
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

-- ---------------------------------------------------------------------------
-- USAGE QUOTAS
-- ---------------------------------------------------------------------------

CREATE POLICY usage_quotas_select_own ON public.usage_quotas
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_psicorei_admin());

CREATE POLICY usage_quotas_update_own ON public.usage_quotas
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY usage_quotas_admin ON public.usage_quotas
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

-- ---------------------------------------------------------------------------
-- FEATURE FLAGS
-- ---------------------------------------------------------------------------

CREATE POLICY feature_flags_select ON public.feature_flags
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY feature_flags_admin ON public.feature_flags
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY user_feature_overrides_select_own ON public.user_feature_overrides
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_psicorei_admin());

CREATE POLICY user_feature_overrides_admin ON public.user_feature_overrides
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

-- ---------------------------------------------------------------------------
-- BIOMagnetic QUESTIONNAIRES (read active for all authenticated)
-- ---------------------------------------------------------------------------

CREATE POLICY biomagnetic_questionnaires_select ON public.biomagnetic_questionnaires
  FOR SELECT TO authenticated
  USING (is_active = true OR public.is_admin_or_therapist());

CREATE POLICY biomagnetic_questionnaires_admin ON public.biomagnetic_questionnaires
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY biomagnetic_questions_select ON public.biomagnetic_questions
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.biomagnetic_questionnaires q
      WHERE q.id = questionnaire_id AND (q.is_active = true OR public.is_admin_or_therapist())
    )
  );

CREATE POLICY biomagnetic_questions_admin ON public.biomagnetic_questions
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

-- ---------------------------------------------------------------------------
-- BIOMagnetic EVALUATIONS
-- ---------------------------------------------------------------------------

CREATE POLICY biomagnetic_evaluations_select_own ON public.biomagnetic_evaluations
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_admin_or_therapist());

CREATE POLICY biomagnetic_evaluations_insert_own ON public.biomagnetic_evaluations
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY biomagnetic_evaluations_update_own ON public.biomagnetic_evaluations
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid() AND status = 'in_progress')
  WITH CHECK (user_id = auth.uid());

CREATE POLICY biomagnetic_evaluations_admin ON public.biomagnetic_evaluations
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

-- ---------------------------------------------------------------------------
-- BIOMagnetic RESPONSES
-- ---------------------------------------------------------------------------

CREATE POLICY biomagnetic_responses_select ON public.biomagnetic_responses
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.biomagnetic_evaluations e
      WHERE e.id = evaluation_id
        AND (e.user_id = auth.uid() OR public.is_admin_or_therapist())
    )
  );

CREATE POLICY biomagnetic_responses_insert ON public.biomagnetic_responses
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.biomagnetic_evaluations e
      WHERE e.id = evaluation_id
        AND e.user_id = auth.uid()
        AND e.status = 'in_progress'
    )
  );

CREATE POLICY biomagnetic_responses_update ON public.biomagnetic_responses
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.biomagnetic_evaluations e
      WHERE e.id = evaluation_id
        AND e.user_id = auth.uid()
        AND e.status = 'in_progress'
    )
  );

-- ---------------------------------------------------------------------------
-- BIOMagnetic RESULTS — critical separation
-- ---------------------------------------------------------------------------

-- Users: SELECT own rows only (API should use biomagnetic_results_user view)
CREATE POLICY biomagnetic_results_select_own ON public.biomagnetic_results
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.biomagnetic_evaluations e
      WHERE e.id = evaluation_id AND e.user_id = auth.uid()
    )
    OR public.is_admin_or_therapist()
  );

-- Insert/update only via service role or admin (engine runs server-side)
CREATE POLICY biomagnetic_results_admin_write ON public.biomagnetic_results
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

-- ---------------------------------------------------------------------------
-- AYURVEDA EVALUATIONS
-- ---------------------------------------------------------------------------

CREATE POLICY ayurveda_evaluations_select_own ON public.ayurveda_evaluations
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_admin_or_therapist());

CREATE POLICY ayurveda_evaluations_insert_own ON public.ayurveda_evaluations
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY ayurveda_evaluations_update_own ON public.ayurveda_evaluations
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid() AND status = 'in_progress')
  WITH CHECK (user_id = auth.uid());

CREATE POLICY ayurveda_evaluations_admin ON public.ayurveda_evaluations
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY ayurveda_responses_select ON public.ayurveda_responses
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.ayurveda_evaluations e
      WHERE e.id = evaluation_id
        AND (e.user_id = auth.uid() OR public.is_admin_or_therapist())
    )
  );

CREATE POLICY ayurveda_responses_insert ON public.ayurveda_responses
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.ayurveda_evaluations e
      WHERE e.id = evaluation_id
        AND e.user_id = auth.uid()
        AND e.status = 'in_progress'
    )
  );

CREATE POLICY ayurveda_responses_update ON public.ayurveda_responses
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.ayurveda_evaluations e
      WHERE e.id = evaluation_id
        AND e.user_id = auth.uid()
        AND e.status = 'in_progress'
    )
  );

CREATE POLICY ayurveda_results_select_own ON public.ayurveda_results
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.ayurveda_evaluations e
      WHERE e.id = evaluation_id AND e.user_id = auth.uid()
    )
    OR public.is_admin_or_therapist()
  );

CREATE POLICY ayurveda_results_admin_write ON public.ayurveda_results
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

-- ---------------------------------------------------------------------------
-- WEEKLY MESSAGES & TIMELINE
-- ---------------------------------------------------------------------------

CREATE POLICY weekly_messages_select_own ON public.weekly_messages
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_psicorei_admin());

CREATE POLICY weekly_messages_admin ON public.weekly_messages
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY timeline_select_own ON public.user_wellness_timeline
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_admin_or_therapist());

CREATE POLICY timeline_insert_own ON public.user_wellness_timeline
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() OR public.is_psicorei_admin());

-- ---------------------------------------------------------------------------
-- KNOWLEDGE BASE — Import (admin only)
-- ---------------------------------------------------------------------------

CREATE POLICY kb_import_batches_admin ON knowledge.kb_import_batches
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

-- Symptoms, patterns, pairs: admin full access; NO user direct read on sensitive tables
CREATE POLICY kb_symptoms_admin ON knowledge.kb_symptoms
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY kb_wellness_patterns_admin ON knowledge.kb_wellness_patterns
  FOR ALL TO authenticated
  USING (public.is_admin_or_therapist())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY kb_symptom_pattern_links_admin ON knowledge.kb_symptom_pattern_links
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

-- Biomagnetic pairs: STRICT — admin and therapist only
CREATE POLICY kb_biomagnetic_pairs_therapist ON knowledge.kb_biomagnetic_pairs
  FOR SELECT TO authenticated
  USING (public.is_admin_or_therapist());

CREATE POLICY kb_biomagnetic_pairs_admin_write ON knowledge.kb_biomagnetic_pairs
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY kb_user_recommendations_admin ON knowledge.kb_user_recommendations
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY kb_pattern_recommendation_links_admin ON knowledge.kb_pattern_recommendation_links
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY kb_wellness_area_mappings_select ON knowledge.kb_wellness_area_mappings
  FOR SELECT TO authenticated
  USING (is_active = true OR public.is_admin_or_therapist());

CREATE POLICY kb_wellness_area_mappings_admin ON knowledge.kb_wellness_area_mappings
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

-- ---------------------------------------------------------------------------
-- KNOWLEDGE BASE — Ayurveda (read reference data)
-- ---------------------------------------------------------------------------

CREATE POLICY kb_doshas_select ON knowledge.kb_doshas
  FOR SELECT TO authenticated
  USING (is_active = true OR public.is_admin_or_therapist());

CREATE POLICY kb_doshas_admin ON knowledge.kb_doshas
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY kb_dosha_questions_select ON knowledge.kb_dosha_questions
  FOR SELECT TO authenticated
  USING (is_active = true OR public.is_admin_or_therapist());

CREATE POLICY kb_dosha_questions_admin ON knowledge.kb_dosha_questions
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY kb_dosha_states_select ON knowledge.kb_dosha_states
  FOR SELECT TO authenticated
  USING (is_active = true OR public.is_admin_or_therapist());

CREATE POLICY kb_dosha_states_admin ON knowledge.kb_dosha_states
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY kb_ayurveda_foods_select ON knowledge.kb_ayurveda_foods
  FOR SELECT TO authenticated
  USING (is_active = true OR public.is_admin_or_therapist());

CREATE POLICY kb_ayurveda_foods_admin ON knowledge.kb_ayurveda_foods
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY kb_ayurveda_habits_select ON knowledge.kb_ayurveda_habits
  FOR SELECT TO authenticated
  USING (is_active = true OR public.is_admin_or_therapist());

CREATE POLICY kb_ayurveda_habits_admin ON knowledge.kb_ayurveda_habits
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY kb_ayurveda_rules_select ON knowledge.kb_ayurveda_recommendation_rules
  FOR SELECT TO authenticated
  USING (is_active = true OR public.is_admin_or_therapist());

CREATE POLICY kb_ayurveda_rules_admin ON knowledge.kb_ayurveda_recommendation_rules
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

-- ---------------------------------------------------------------------------
-- AUDIT LOGS (admin read, insert via function)
-- ---------------------------------------------------------------------------

CREATE POLICY audit_logs_select_admin ON admin.audit_logs
  FOR SELECT TO authenticated
  USING (public.is_psicorei_admin());

CREATE POLICY audit_logs_insert ON admin.audit_logs
  FOR INSERT TO authenticated
  WITH CHECK (public.is_admin_or_therapist());

-- ---------------------------------------------------------------------------
-- Table grants (required for custom schemas)
-- ---------------------------------------------------------------------------

GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA knowledge TO authenticated;
GRANT SELECT, INSERT ON ALL TABLES IN SCHEMA admin TO authenticated;

GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL TABLES IN SCHEMA knowledge TO service_role;
GRANT ALL ON ALL TABLES IN SCHEMA admin TO service_role;

GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA knowledge TO authenticated;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA knowledge GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA admin GRANT SELECT, INSERT ON TABLES TO authenticated;
