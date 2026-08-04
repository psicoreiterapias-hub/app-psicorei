-- =============================================================================
-- Psicorei: Move knowledge tables to public schema
-- Fixes: "Could not find table public.kb_import_batches in schema cache"
-- Supabase PostgREST works reliably with public schema tables
-- =============================================================================

-- Drop bridge views if created by 00018
DROP VIEW IF EXISTS public.kb_import_batches CASCADE;
DROP VIEW IF EXISTS public.kb_symptoms CASCADE;
DROP VIEW IF EXISTS public.kb_wellness_patterns CASCADE;
DROP VIEW IF EXISTS public.kb_symptom_pattern_links CASCADE;
DROP VIEW IF EXISTS public.kb_biomagnetic_pairs CASCADE;
DROP VIEW IF EXISTS public.kb_user_recommendations CASCADE;
DROP VIEW IF EXISTS public.kb_pattern_recommendation_links CASCADE;
DROP VIEW IF EXISTS public.kb_wellness_area_mappings CASCADE;
DROP VIEW IF EXISTS public.kb_doshas CASCADE;
DROP VIEW IF EXISTS public.kb_dosha_questions CASCADE;
DROP VIEW IF EXISTS public.kb_dosha_states CASCADE;
DROP VIEW IF EXISTS public.kb_ayurveda_foods CASCADE;
DROP VIEW IF EXISTS public.kb_ayurveda_habits CASCADE;
DROP VIEW IF EXISTS public.kb_ayurveda_recommendation_rules CASCADE;
DROP VIEW IF EXISTS public.audit_logs CASCADE;

-- Move enum used by kb_import_batches
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON t.typnamespace = n.oid
    WHERE t.typname = 'import_batch_status' AND n.nspname = 'knowledge'
  ) THEN
    ALTER TYPE knowledge.import_batch_status SET SCHEMA public;
  END IF;
END $$;

-- Move knowledge tables → public (order: parents first)
ALTER TABLE knowledge.kb_import_batches SET SCHEMA public;
ALTER TABLE knowledge.kb_wellness_area_mappings SET SCHEMA public;
ALTER TABLE knowledge.kb_symptoms SET SCHEMA public;
ALTER TABLE knowledge.kb_wellness_patterns SET SCHEMA public;
ALTER TABLE knowledge.kb_symptom_pattern_links SET SCHEMA public;
ALTER TABLE knowledge.kb_biomagnetic_pairs SET SCHEMA public;
ALTER TABLE knowledge.kb_user_recommendations SET SCHEMA public;
ALTER TABLE knowledge.kb_pattern_recommendation_links SET SCHEMA public;
ALTER TABLE knowledge.kb_doshas SET SCHEMA public;
ALTER TABLE knowledge.kb_dosha_questions SET SCHEMA public;
ALTER TABLE knowledge.kb_dosha_states SET SCHEMA public;
ALTER TABLE knowledge.kb_ayurveda_foods SET SCHEMA public;
ALTER TABLE knowledge.kb_ayurveda_habits SET SCHEMA public;
ALTER TABLE knowledge.kb_ayurveda_recommendation_rules SET SCHEMA public;

-- Move audit logs → public
ALTER TABLE admin.audit_logs SET SCHEMA public;

-- Update publish_batch to reference public tables
CREATE OR REPLACE FUNCTION knowledge.publish_batch(
  p_batch_id UUID,
  p_reviewer_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_status import_batch_status;
BEGIN
  SELECT status INTO v_status
  FROM public.kb_import_batches
  WHERE id = p_batch_id;

  IF v_status IS NULL THEN
    RAISE EXCEPTION 'Lote no encontrado';
  END IF;

  IF v_status NOT IN ('review', 'uploaded') THEN
    RAISE EXCEPTION 'El lote debe estar en revisión para publicarse (actual: %)', v_status;
  END IF;

  UPDATE public.kb_symptoms
  SET is_active = false, updated_at = now()
  WHERE batch_id IS DISTINCT FROM p_batch_id AND is_active = true;

  UPDATE public.kb_wellness_patterns
  SET is_active = false, updated_at = now()
  WHERE batch_id IS DISTINCT FROM p_batch_id AND is_active = true;

  UPDATE public.kb_biomagnetic_pairs
  SET is_active = false, updated_at = now()
  WHERE batch_id IS DISTINCT FROM p_batch_id AND is_active = true;

  UPDATE public.kb_user_recommendations
  SET is_active = false, updated_at = now()
  WHERE batch_id IS DISTINCT FROM p_batch_id AND is_active = true;

  UPDATE public.kb_symptoms SET is_active = true, updated_at = now()
  WHERE batch_id = p_batch_id;

  UPDATE public.kb_wellness_patterns SET is_active = true, updated_at = now()
  WHERE batch_id = p_batch_id;

  UPDATE public.kb_biomagnetic_pairs SET is_active = true, updated_at = now()
  WHERE batch_id = p_batch_id;

  UPDATE public.kb_user_recommendations SET is_active = true, updated_at = now()
  WHERE batch_id = p_batch_id;

  UPDATE public.kb_import_batches
  SET status = 'published', published_at = now(), reviewed_by = p_reviewer_id, updated_at = now()
  WHERE id = p_batch_id;
END;
$$;

-- Reload PostgREST schema cache
NOTIFY pgrst, 'reload schema';

COMMENT ON TABLE public.kb_import_batches IS 'Knowledge import batches (moved from knowledge schema for Supabase API)';
