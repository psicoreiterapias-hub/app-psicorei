-- Psicorei: publish_knowledge_batch RPC (optional — app also publishes via direct table updates)
-- Run in Supabase SQL Editor if you prefer RPC over app-side publish

CREATE OR REPLACE FUNCTION public.publish_knowledge_batch(
  p_batch_id UUID,
  p_reviewer_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_status public.import_batch_status;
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
  WHERE is_active = true AND batch_id IS DISTINCT FROM p_batch_id;

  UPDATE public.kb_wellness_patterns
  SET is_active = false, updated_at = now()
  WHERE is_active = true AND batch_id IS DISTINCT FROM p_batch_id;

  UPDATE public.kb_biomagnetic_pairs
  SET is_active = false, updated_at = now()
  WHERE is_active = true AND batch_id IS DISTINCT FROM p_batch_id;

  UPDATE public.kb_user_recommendations
  SET is_active = false, updated_at = now()
  WHERE is_active = true AND batch_id IS DISTINCT FROM p_batch_id;

  UPDATE public.kb_symptoms
  SET is_active = true, updated_at = now()
  WHERE batch_id = p_batch_id;

  UPDATE public.kb_wellness_patterns
  SET is_active = true, updated_at = now()
  WHERE batch_id = p_batch_id;

  UPDATE public.kb_biomagnetic_pairs
  SET is_active = true, updated_at = now()
  WHERE batch_id = p_batch_id;

  UPDATE public.kb_user_recommendations
  SET is_active = true, updated_at = now()
  WHERE batch_id = p_batch_id;

  UPDATE public.kb_import_batches
  SET
    status = 'published',
    published_at = now(),
    reviewed_by = p_reviewer_id,
    updated_at = now()
  WHERE id = p_batch_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.publish_knowledge_batch(UUID, UUID) TO authenticated, service_role;

NOTIFY pgrst, 'reload schema';
