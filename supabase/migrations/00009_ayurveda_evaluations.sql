-- =============================================================================
-- Psicorei: Ayurveda Evaluations
-- =============================================================================

CREATE TABLE public.ayurveda_evaluations (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status        public.evaluation_status NOT NULL DEFAULT 'in_progress',
  started_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at  TIMESTAMPTZ,
  metadata      JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_ayurveda_evaluations_user ON public.ayurveda_evaluations (user_id, created_at DESC);
CREATE INDEX idx_ayurveda_evaluations_status ON public.ayurveda_evaluations (user_id, status);

CREATE TRIGGER ayurveda_evaluations_set_updated_at
  BEFORE UPDATE ON public.ayurveda_evaluations
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------

CREATE TABLE public.ayurveda_responses (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  evaluation_id   UUID NOT NULL REFERENCES public.ayurveda_evaluations(id) ON DELETE CASCADE,
  question_id     UUID NOT NULL REFERENCES knowledge.kb_dosha_questions(id),
  selected_option JSONB NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (evaluation_id, question_id)
);

CREATE INDEX idx_ayurveda_responses_evaluation ON public.ayurveda_responses (evaluation_id);

-- ---------------------------------------------------------------------------

CREATE TABLE public.ayurveda_results (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  evaluation_id       UUID NOT NULL UNIQUE REFERENCES public.ayurveda_evaluations(id) ON DELETE CASCADE,
  predominant_dosha   TEXT NOT NULL,
  secondary_dosha     TEXT,
  current_state       public.dosha_state NOT NULL,
  imbalance_level     public.imbalance_level NOT NULL DEFAULT 'mild',
  dosha_scores        JSONB NOT NULL DEFAULT '{}'::jsonb,
  foods_recommended   JSONB NOT NULL DEFAULT '[]'::jsonb,
  foods_moderate      JSONB NOT NULL DEFAULT '[]'::jsonb,
  habits              JSONB NOT NULL DEFAULT '[]'::jsonb,
  recommendations     JSONB NOT NULL DEFAULT '[]'::jsonb,
  engine_version      TEXT NOT NULL DEFAULT 'ay-1.0.0',
  disclaimer          TEXT NOT NULL DEFAULT
    'Recomendaciones orientativas basadas en Ayurveda. No constituye diagnóstico médico.',
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_ayurveda_results_evaluation ON public.ayurveda_results (evaluation_id);
CREATE INDEX idx_ayurveda_results_dosha ON public.ayurveda_results (predominant_dosha, current_state);
