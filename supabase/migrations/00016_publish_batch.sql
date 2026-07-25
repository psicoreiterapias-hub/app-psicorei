-- =============================================================================
-- Psicorei: Atomic publish for Knowledge Importer
-- =============================================================================

CREATE OR REPLACE FUNCTION knowledge.publish_batch(
  p_batch_id UUID,
  p_reviewer_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = knowledge, public
AS $$
DECLARE
  v_status knowledge.import_batch_status;
BEGIN
  SELECT status INTO v_status
  FROM knowledge.kb_import_batches
  WHERE id = p_batch_id;

  IF v_status IS NULL THEN
    RAISE EXCEPTION 'Lote no encontrado';
  END IF;

  IF v_status NOT IN ('review', 'uploaded') THEN
    RAISE EXCEPTION 'El lote debe estar en revisión para publicarse (actual: %)', v_status;
  END IF;

  -- Deactivate previous published knowledge
  UPDATE knowledge.kb_symptoms
  SET is_active = false, updated_at = now()
  WHERE batch_id IS DISTINCT FROM p_batch_id AND is_active = true;

  UPDATE knowledge.kb_wellness_patterns
  SET is_active = false, updated_at = now()
  WHERE batch_id IS DISTINCT FROM p_batch_id AND is_active = true;

  UPDATE knowledge.kb_biomagnetic_pairs
  SET is_active = false, updated_at = now()
  WHERE batch_id IS DISTINCT FROM p_batch_id AND is_active = true;

  UPDATE knowledge.kb_user_recommendations
  SET is_active = false, updated_at = now()
  WHERE batch_id IS DISTINCT FROM p_batch_id AND is_active = true;

  -- Activate this batch
  UPDATE knowledge.kb_symptoms
  SET is_active = true, updated_at = now()
  WHERE batch_id = p_batch_id;

  UPDATE knowledge.kb_wellness_patterns
  SET is_active = true, updated_at = now()
  WHERE batch_id = p_batch_id;

  UPDATE knowledge.kb_biomagnetic_pairs
  SET is_active = true, updated_at = now()
  WHERE batch_id = p_batch_id;

  UPDATE knowledge.kb_user_recommendations
  SET is_active = true, updated_at = now()
  WHERE batch_id = p_batch_id;

  UPDATE knowledge.kb_import_batches
  SET
    status = 'published',
    published_at = now(),
    reviewed_by = p_reviewer_id,
    updated_at = now()
  WHERE id = p_batch_id;
END;
$$;

REVOKE ALL ON FUNCTION knowledge.publish_batch(UUID, UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION knowledge.publish_batch(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION knowledge.publish_batch(UUID, UUID) TO service_role;

COMMENT ON FUNCTION knowledge.publish_batch IS
  'Publica un lote de importación: desactiva KB anterior y activa registros del lote';
