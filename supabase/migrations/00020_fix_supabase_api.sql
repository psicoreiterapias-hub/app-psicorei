-- =============================================================================
-- Psicorei: Fix Supabase API — move all KB tables + RPC functions
-- Run this ENTIRE file in Supabase SQL Editor
-- =============================================================================

-- 1. Drop bridge views if any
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

-- 2. Ensure enum exists in public
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t JOIN pg_namespace n ON t.typnamespace = n.oid
    WHERE n.nspname = 'public' AND t.typname = 'import_batch_status'
  ) THEN
    IF EXISTS (
      SELECT 1 FROM pg_type t JOIN pg_namespace n ON t.typnamespace = n.oid
      WHERE n.nspname = 'knowledge' AND t.typname = 'import_batch_status'
    ) THEN
      ALTER TYPE knowledge.import_batch_status SET SCHEMA public;
    ELSE
      CREATE TYPE public.import_batch_status AS ENUM (
        'uploaded', 'processing', 'review', 'published', 'rejected'
      );
    END IF;
  END IF;
END $$;

-- 3. Move ALL tables from knowledge → public
DO $$
DECLARE r RECORD;
BEGIN
  FOR r IN SELECT tablename FROM pg_tables WHERE schemaname = 'knowledge' ORDER BY tablename
  LOOP
    EXECUTE format('ALTER TABLE knowledge.%I SET SCHEMA public', r.tablename);
  END LOOP;
END $$;

-- 4. Move audit_logs from admin → public
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_tables WHERE schemaname = 'admin' AND tablename = 'audit_logs'
  ) THEN
    ALTER TABLE admin.audit_logs SET SCHEMA public;
  END IF;
END $$;

-- 5. Ensure kb_import_batches exists in public (create if migration never ran)
CREATE TABLE IF NOT EXISTS public.kb_import_batches (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_filename       TEXT NOT NULL,
  source_storage_path   TEXT NOT NULL,
  status                public.import_batch_status NOT NULL DEFAULT 'uploaded',
  extracted_raw         JSONB,
  extraction_model      TEXT,
  error_message         TEXT,
  imported_by           UUID NOT NULL REFERENCES public.profiles(id),
  reviewed_by           UUID REFERENCES public.profiles(id),
  published_at          TIMESTAMPTZ,
  version               INT NOT NULL DEFAULT 1,
  notes                 TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Grants
GRANT ALL ON public.kb_import_batches TO postgres, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.kb_import_batches TO authenticated;

-- 7. RPC functions (always work — bypass schema cache issues)
CREATE OR REPLACE FUNCTION public.api_create_kb_import_batch(
  p_id UUID,
  p_source_filename TEXT,
  p_source_storage_path TEXT,
  p_imported_by UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_row public.kb_import_batches;
BEGIN
  INSERT INTO public.kb_import_batches (id, source_filename, source_storage_path, status, imported_by)
  VALUES (p_id, p_source_filename, p_source_storage_path, 'uploaded', p_imported_by)
  RETURNING * INTO v_row;
  RETURN jsonb_build_object(
    'id', v_row.id,
    'source_filename', v_row.source_filename,
    'status', v_row.status,
    'created_at', v_row.created_at
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.api_list_kb_import_batches()
RETURNS JSONB
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'id', id,
        'source_filename', source_filename,
        'status', status,
        'extraction_model', extraction_model,
        'error_message', error_message,
        'published_at', published_at,
        'created_at', created_at,
        'updated_at', updated_at
      ) ORDER BY created_at DESC
    ),
    '[]'::jsonb
  )
  FROM public.kb_import_batches;
$$;

CREATE OR REPLACE FUNCTION public.api_get_kb_import_batch(p_id UUID)
RETURNS JSONB
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT to_jsonb(t)
  FROM public.kb_import_batches t
  WHERE id = p_id;
$$;

CREATE OR REPLACE FUNCTION public.api_update_kb_import_batch(
  p_id UUID,
  p_status TEXT DEFAULT NULL,
  p_extracted_raw JSONB DEFAULT NULL,
  p_extraction_model TEXT DEFAULT NULL,
  p_error_message TEXT DEFAULT NULL,
  p_reviewed_by UUID DEFAULT NULL,
  p_notes TEXT DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.kb_import_batches SET
    status = COALESCE(p_status::public.import_batch_status, status),
    extracted_raw = COALESCE(p_extracted_raw, extracted_raw),
    extraction_model = COALESCE(p_extraction_model, extraction_model),
    error_message = p_error_message,
    reviewed_by = COALESCE(p_reviewed_by, reviewed_by),
    notes = COALESCE(p_notes, notes),
    updated_at = now()
  WHERE id = p_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.api_insert_audit_log(
  p_actor_id UUID,
  p_action TEXT,
  p_entity_type TEXT,
  p_entity_id UUID,
  p_payload JSONB DEFAULT '{}'::jsonb
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, payload)
  VALUES (p_actor_id, p_action, p_entity_type, p_entity_id, p_payload);
EXCEPTION WHEN undefined_table THEN
  NULL;
END;
$$;

GRANT EXECUTE ON FUNCTION public.api_create_kb_import_batch(UUID, TEXT, TEXT, UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.api_list_kb_import_batches() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.api_get_kb_import_batch(UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.api_update_kb_import_batch(UUID, TEXT, JSONB, TEXT, TEXT, UUID, TEXT) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.api_insert_audit_log(UUID, TEXT, TEXT, UUID, JSONB) TO authenticated, service_role;

-- 8. Reload PostgREST schema cache
NOTIFY pgrst, 'reload schema';
NOTIFY pgrst, 'reload config';
