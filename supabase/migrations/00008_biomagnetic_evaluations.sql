-- =============================================================================
-- Psicorei: Biomagnetic Evaluations
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Questionnaires
-- ---------------------------------------------------------------------------

CREATE TABLE public.biomagnetic_questionnaires (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  version     INT NOT NULL DEFAULT 1,
  title       TEXT NOT NULL,
  is_active   BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_biomagnetic_questionnaires_active ON public.biomagnetic_questionnaires (is_active)
  WHERE is_active = true;

CREATE TRIGGER biomagnetic_questionnaires_set_updated_at
  BEFORE UPDATE ON public.biomagnetic_questionnaires
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Questions (linked to KB symptoms)
-- ---------------------------------------------------------------------------

CREATE TABLE public.biomagnetic_questions (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  questionnaire_id    UUID NOT NULL REFERENCES public.biomagnetic_questionnaires(id) ON DELETE CASCADE,
  symptom_id          UUID NOT NULL REFERENCES knowledge.kb_symptoms(id),
  question_text       TEXT NOT NULL,
  input_type          public.question_input_type NOT NULL DEFAULT 'boolean',
  order_index         INT NOT NULL DEFAULT 0,
  is_required         BOOLEAN NOT NULL DEFAULT true,
  config              JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (questionnaire_id, symptom_id)
);

CREATE INDEX idx_biomagnetic_questions_questionnaire ON public.biomagnetic_questions (questionnaire_id, order_index);
CREATE INDEX idx_biomagnetic_questions_symptom ON public.biomagnetic_questions (symptom_id);

-- ---------------------------------------------------------------------------
-- Evaluations
-- ---------------------------------------------------------------------------

CREATE TABLE public.biomagnetic_evaluations (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  questionnaire_id    UUID NOT NULL REFERENCES public.biomagnetic_questionnaires(id),
  status              public.evaluation_status NOT NULL DEFAULT 'in_progress',
  kb_version          INT,
  started_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at        TIMESTAMPTZ,
  metadata            JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_biomagnetic_evaluations_user ON public.biomagnetic_evaluations (user_id, created_at DESC);
CREATE INDEX idx_biomagnetic_evaluations_status ON public.biomagnetic_evaluations (user_id, status);
CREATE INDEX idx_biomagnetic_evaluations_completed ON public.biomagnetic_evaluations (completed_at DESC)
  WHERE status = 'completed';

CREATE TRIGGER biomagnetic_evaluations_set_updated_at
  BEFORE UPDATE ON public.biomagnetic_evaluations
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Responses
-- ---------------------------------------------------------------------------

CREATE TABLE public.biomagnetic_responses (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  evaluation_id   UUID NOT NULL REFERENCES public.biomagnetic_evaluations(id) ON DELETE CASCADE,
  question_id     UUID NOT NULL REFERENCES public.biomagnetic_questions(id),
  symptom_id      UUID NOT NULL REFERENCES knowledge.kb_symptoms(id),
  value           JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (evaluation_id, question_id)
);

CREATE INDEX idx_biomagnetic_responses_evaluation ON public.biomagnetic_responses (evaluation_id);
CREATE INDEX idx_biomagnetic_responses_symptom ON public.biomagnetic_responses (symptom_id);

CREATE TRIGGER biomagnetic_responses_set_updated_at
  BEFORE UPDATE ON public.biomagnetic_responses
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

COMMENT ON COLUMN public.biomagnetic_responses.value IS
  'Ej: { "selected": true, "intensity": 3 } o { "selected_options": ["a","b"] }';

-- ---------------------------------------------------------------------------
-- Results (immutable snapshot after completion)
-- ---------------------------------------------------------------------------

CREATE TABLE public.biomagnetic_results (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  evaluation_id           UUID NOT NULL UNIQUE REFERENCES public.biomagnetic_evaluations(id) ON DELETE CASCADE,
  overall_score           NUMERIC(5, 2) NOT NULL,
  wellness_areas          JSONB NOT NULL DEFAULT '[]'::jsonb,
  user_recommendations    JSONB NOT NULL DEFAULT '[]'::jsonb,
  suggest_professional    BOOLEAN NOT NULL DEFAULT false,
  engine_version          TEXT NOT NULL DEFAULT 'bm-1.0.0',
  disclaimer              TEXT NOT NULL DEFAULT
    'Esta evaluación identifica patrones de bienestar según síntomas reportados. No constituye diagnóstico médico.',
  created_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_biomagnetic_results_evaluation ON public.biomagnetic_results (evaluation_id);

COMMENT ON TABLE public.biomagnetic_results IS
  'Snapshot inmutable orientado al usuario — sin datos clínicos internos';

-- Datos clínicos internos (pares biomagnéticos, etc.) — tabla separada
CREATE TABLE public.biomagnetic_therapist_extensions (
  evaluation_id         UUID PRIMARY KEY REFERENCES public.biomagnetic_evaluations(id) ON DELETE CASCADE,
  matched_pattern_ids   UUID[] NOT NULL DEFAULT '{}',
  therapist_view        JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_biomagnetic_therapist_ext_patterns
  ON public.biomagnetic_therapist_extensions USING GIN (matched_pattern_ids);

COMMENT ON TABLE public.biomagnetic_therapist_extensions IS
  'Pares biomagnéticos y observaciones — acceso exclusivo admin/terapeuta';
