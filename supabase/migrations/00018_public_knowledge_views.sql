-- =============================================================================
-- Psicorei: Public views bridge to knowledge schema
-- Fixes "Invalid schema: knowledge" on Supabase hosted (PostgREST public only)
-- =============================================================================

-- Import batches
CREATE OR REPLACE VIEW public.kb_import_batches
WITH (security_invoker = true) AS
  SELECT * FROM knowledge.kb_import_batches;

-- Biomagnetic KB
CREATE OR REPLACE VIEW public.kb_symptoms
WITH (security_invoker = true) AS
  SELECT * FROM knowledge.kb_symptoms;

CREATE OR REPLACE VIEW public.kb_wellness_patterns
WITH (security_invoker = true) AS
  SELECT * FROM knowledge.kb_wellness_patterns;

CREATE OR REPLACE VIEW public.kb_symptom_pattern_links
WITH (security_invoker = true) AS
  SELECT * FROM knowledge.kb_symptom_pattern_links;

CREATE OR REPLACE VIEW public.kb_biomagnetic_pairs
WITH (security_invoker = true) AS
  SELECT * FROM knowledge.kb_biomagnetic_pairs;

CREATE OR REPLACE VIEW public.kb_user_recommendations
WITH (security_invoker = true) AS
  SELECT * FROM knowledge.kb_user_recommendations;

CREATE OR REPLACE VIEW public.kb_pattern_recommendation_links
WITH (security_invoker = true) AS
  SELECT * FROM knowledge.kb_pattern_recommendation_links;

CREATE OR REPLACE VIEW public.kb_wellness_area_mappings
WITH (security_invoker = true) AS
  SELECT * FROM knowledge.kb_wellness_area_mappings;

-- Ayurveda KB (for future use)
CREATE OR REPLACE VIEW public.kb_doshas
WITH (security_invoker = true) AS
  SELECT * FROM knowledge.kb_doshas;

CREATE OR REPLACE VIEW public.kb_dosha_questions
WITH (security_invoker = true) AS
  SELECT * FROM knowledge.kb_dosha_questions;

CREATE OR REPLACE VIEW public.kb_dosha_states
WITH (security_invoker = true) AS
  SELECT * FROM knowledge.kb_dosha_states;

CREATE OR REPLACE VIEW public.kb_ayurveda_foods
WITH (security_invoker = true) AS
  SELECT * FROM knowledge.kb_ayurveda_foods;

CREATE OR REPLACE VIEW public.kb_ayurveda_habits
WITH (security_invoker = true) AS
  SELECT * FROM knowledge.kb_ayurveda_habits;

CREATE OR REPLACE VIEW public.kb_ayurveda_recommendation_rules
WITH (security_invoker = true) AS
  SELECT * FROM knowledge.kb_ayurveda_recommendation_rules;

-- Audit logs bridge
CREATE OR REPLACE VIEW public.audit_logs
WITH (security_invoker = true) AS
  SELECT * FROM admin.audit_logs;

-- Grants on views (public schema)
GRANT SELECT, INSERT, UPDATE, DELETE ON public.kb_import_batches TO authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.kb_symptoms TO authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.kb_wellness_patterns TO authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.kb_symptom_pattern_links TO authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.kb_biomagnetic_pairs TO authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.kb_user_recommendations TO authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.kb_pattern_recommendation_links TO authenticated, service_role;
GRANT SELECT ON public.kb_wellness_area_mappings TO authenticated, service_role;
GRANT SELECT ON public.kb_doshas TO authenticated, service_role;
GRANT SELECT ON public.kb_dosha_questions TO authenticated, service_role;
GRANT SELECT, INSERT ON public.audit_logs TO authenticated, service_role;

-- Publish wrapper in public schema
CREATE OR REPLACE FUNCTION public.publish_knowledge_batch(
  p_batch_id UUID,
  p_reviewer_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = knowledge, public
AS $$
BEGIN
  PERFORM knowledge.publish_batch(p_batch_id, p_reviewer_id);
END;
$$;

GRANT EXECUTE ON FUNCTION public.publish_knowledge_batch(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.publish_knowledge_batch(UUID, UUID) TO service_role;

COMMENT ON VIEW public.kb_import_batches IS 'Bridge view → knowledge.kb_import_batches for PostgREST API';
