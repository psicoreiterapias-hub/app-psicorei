-- =============================================================================
-- ICE: Engine version registry & evaluation snapshots
-- Tracks KB, Questionnaire, and Inference Engine versions per evaluation
-- =============================================================================

CREATE TABLE compliance.engine_version_registry (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  engine_type     TEXT NOT NULL CHECK (engine_type IN ('knowledge_base', 'questionnaire', 'inference')),
  version_label   TEXT NOT NULL,
  description     TEXT,
  is_active       BOOLEAN NOT NULL DEFAULT true,
  released_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  metadata        JSONB NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (engine_type, version_label)
);

COMMENT ON TABLE compliance.engine_version_registry IS
  'Canonical version labels for KB, questionnaire, and inference engines';

-- ---------------------------------------------------------------------------
-- Structured snapshot on biomagnetic evaluations
-- ---------------------------------------------------------------------------

ALTER TABLE public.biomagnetic_evaluations
  ADD COLUMN IF NOT EXISTS kb_import_batch_id UUID REFERENCES public.kb_import_batches(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS kb_fingerprint TEXT,
  ADD COLUMN IF NOT EXISTS kb_version_label TEXT,
  ADD COLUMN IF NOT EXISTS questionnaire_version INT,
  ADD COLUMN IF NOT EXISTS questionnaire_engine_version TEXT NOT NULL DEFAULT 'qe-1.0.0',
  ADD COLUMN IF NOT EXISTS inference_engine_version TEXT,
  ADD COLUMN IF NOT EXISTS engine_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb;

COMMENT ON COLUMN public.biomagnetic_evaluations.kb_version IS
  'Legacy int — prefer kb_import_batch_id + kb_fingerprint + kb_version_label';
COMMENT ON COLUMN public.biomagnetic_evaluations.engine_snapshot IS
  'Immutable snapshot at evaluation start: {kb, questionnaire, inference} version refs';

CREATE INDEX IF NOT EXISTS idx_biomagnetic_evaluations_kb_batch
  ON public.biomagnetic_evaluations (kb_import_batch_id);

-- ---------------------------------------------------------------------------
-- Snapshot on results (immutable at completion)
-- ---------------------------------------------------------------------------

ALTER TABLE public.biomagnetic_results
  ADD COLUMN IF NOT EXISTS kb_import_batch_id UUID REFERENCES public.kb_import_batches(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS kb_fingerprint TEXT,
  ADD COLUMN IF NOT EXISTS kb_version_label TEXT,
  ADD COLUMN IF NOT EXISTS questionnaire_id UUID REFERENCES public.biomagnetic_questionnaires(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS questionnaire_version INT,
  ADD COLUMN IF NOT EXISTS questionnaire_engine_version TEXT,
  ADD COLUMN IF NOT EXISTS inference_engine_version TEXT,
  ADD COLUMN IF NOT EXISTS engine_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb;

COMMENT ON COLUMN public.biomagnetic_results.engine_version IS
  'Legacy inference label — prefer inference_engine_version + engine_snapshot';

-- ---------------------------------------------------------------------------
-- Ayurveda evaluations (parallel versioning)
-- ---------------------------------------------------------------------------

ALTER TABLE public.ayurveda_evaluations
  ADD COLUMN IF NOT EXISTS kb_import_batch_id UUID REFERENCES public.kb_import_batches(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS kb_fingerprint TEXT,
  ADD COLUMN IF NOT EXISTS kb_version_label TEXT,
  ADD COLUMN IF NOT EXISTS questionnaire_engine_version TEXT NOT NULL DEFAULT 'qe-1.0.0',
  ADD COLUMN IF NOT EXISTS inference_engine_version TEXT,
  ADD COLUMN IF NOT EXISTS engine_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE public.ayurveda_results
  ADD COLUMN IF NOT EXISTS kb_import_batch_id UUID REFERENCES public.kb_import_batches(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS kb_fingerprint TEXT,
  ADD COLUMN IF NOT EXISTS kb_version_label TEXT,
  ADD COLUMN IF NOT EXISTS inference_engine_version TEXT,
  ADD COLUMN IF NOT EXISTS engine_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb;

-- ---------------------------------------------------------------------------
-- Helper: build engine snapshot JSON at evaluation start
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION compliance.build_engine_snapshot(
  p_kb_batch_id UUID,
  p_questionnaire_id UUID,
  p_inference_version TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = compliance, public
AS $$
DECLARE
  v_batch RECORD;
  v_q RECORD;
  v_snapshot JSONB;
BEGIN
  SELECT id, source_filename, published_at, status
  INTO v_batch
  FROM public.kb_import_batches
  WHERE id = p_kb_batch_id;

  SELECT id, version, kb_fingerprint, compiled_at
  INTO v_q
  FROM public.biomagnetic_questionnaires
  WHERE id = p_questionnaire_id;

  v_snapshot := jsonb_build_object(
    'captured_at', now(),
    'knowledge_base', jsonb_build_object(
      'batch_id', v_batch.id,
      'source_filename', v_batch.source_filename,
      'published_at', v_batch.published_at,
      'fingerprint', v_q.kb_fingerprint,
      'version_label', COALESCE(v_q.kb_fingerprint, v_batch.id::text)
    ),
    'questionnaire', jsonb_build_object(
      'id', v_q.id,
      'version', v_q.version,
      'engine_version', 'qe-1.0.0',
      'kb_fingerprint', v_q.kb_fingerprint,
      'compiled_at', v_q.compiled_at
    ),
    'inference', jsonb_build_object(
      'engine_version', p_inference_version,
      'available', p_inference_version IS NOT NULL
    )
  );

  RETURN v_snapshot;
END;
$$;

GRANT EXECUTE ON FUNCTION compliance.build_engine_snapshot TO authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Populate evaluation columns from snapshot helper
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION compliance.sync_evaluation_engine_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = compliance, public
AS $$
DECLARE
  v_q RECORD;
  v_batch_id UUID;
BEGIN
  IF NEW.questionnaire_id IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT bq.version, bq.kb_fingerprint, bq.kb_batch_id
  INTO v_q
  FROM public.biomagnetic_questionnaires bq
  WHERE bq.id = NEW.questionnaire_id;

  v_batch_id := COALESCE(NEW.kb_import_batch_id, v_q.kb_batch_id);

  IF NEW.engine_snapshot = '{}'::jsonb OR NEW.engine_snapshot IS NULL THEN
    NEW.engine_snapshot := compliance.build_engine_snapshot(
      v_batch_id,
      NEW.questionnaire_id,
      NEW.inference_engine_version
    );
  END IF;

  NEW.kb_import_batch_id := v_batch_id;
  NEW.kb_fingerprint := COALESCE(NEW.kb_fingerprint, v_q.kb_fingerprint);
  NEW.kb_version_label := COALESCE(NEW.kb_version_label, v_q.kb_fingerprint);
  NEW.questionnaire_version := COALESCE(NEW.questionnaire_version, v_q.version);
  NEW.questionnaire_engine_version := COALESCE(NEW.questionnaire_engine_version, 'qe-1.0.0');

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS biomagnetic_evaluations_engine_snapshot ON public.biomagnetic_evaluations;
CREATE TRIGGER biomagnetic_evaluations_engine_snapshot
  BEFORE INSERT OR UPDATE OF questionnaire_id ON public.biomagnetic_evaluations
  FOR EACH ROW
  EXECUTE FUNCTION compliance.sync_evaluation_engine_columns();
