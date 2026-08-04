-- Psicorei: RPC functions for Knowledge Importer (safe to re-run)
-- Run in Supabase SQL Editor if api_get_kb_import_batch is missing from schema cache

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

NOTIFY pgrst, 'reload schema';
NOTIFY pgrst, 'reload config';
