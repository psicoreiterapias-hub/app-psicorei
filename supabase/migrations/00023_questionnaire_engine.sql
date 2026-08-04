-- =============================================================================
-- Psicorei: Dynamic Questionnaire Engine — config tables + extensions
-- =============================================================================

-- Extend question input types (idempotent)
DO $$ BEGIN ALTER TYPE public.question_input_type ADD VALUE 'frequency'; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN ALTER TYPE public.question_input_type ADD VALUE 'scale_10'; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN ALTER TYPE public.question_input_type ADD VALUE 'intensity'; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN ALTER TYPE public.question_input_type ADD VALUE 'text'; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN ALTER TYPE public.question_input_type ADD VALUE 'date'; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN ALTER TYPE public.question_input_type ADD VALUE 'number'; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ---------------------------------------------------------------------------
-- UX sections (wizard steps)
-- ---------------------------------------------------------------------------

CREATE TABLE public.kb_questionnaire_sections (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        TEXT NOT NULL UNIQUE,
  label       TEXT NOT NULL,
  description TEXT,
  icon        TEXT,
  sort_order  INT NOT NULL DEFAULT 0,
  is_active   BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_kb_questionnaire_sections_active
  ON public.kb_questionnaire_sections (is_active, sort_order);

CREATE TRIGGER kb_questionnaire_sections_set_updated_at
  BEFORE UPDATE ON public.kb_questionnaire_sections
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE public.kb_questionnaire_sections IS
  'Secciones del cuestionario dinámico (pasos del wizard UX)';

-- ---------------------------------------------------------------------------
-- Map symptom.category (from manuals) → questionnaire section
-- ---------------------------------------------------------------------------

CREATE TABLE public.kb_symptom_category_mappings (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pattern     TEXT NOT NULL,
  section_id  UUID NOT NULL REFERENCES public.kb_questionnaire_sections(id) ON DELETE CASCADE,
  priority    INT NOT NULL DEFAULT 0,
  is_active   BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (pattern, section_id)
);

CREATE INDEX idx_kb_symptom_category_mappings_priority
  ON public.kb_symptom_category_mappings (priority DESC, is_active);

COMMENT ON COLUMN public.kb_symptom_category_mappings.pattern IS
  'Substring match (case-insensitive) against kb_symptoms.category';

-- ---------------------------------------------------------------------------
-- Default question templates (global or per section)
-- ---------------------------------------------------------------------------

CREATE TABLE public.kb_question_templates (
  id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id                UUID REFERENCES public.kb_questionnaire_sections(id) ON DELETE CASCADE,
  name                      TEXT NOT NULL,
  input_type                public.question_input_type NOT NULL DEFAULT 'boolean',
  primary_question_template TEXT NOT NULL DEFAULT '¿Has experimentado {symptom} recientemente?',
  secondary_question_template TEXT,
  config                    JSONB NOT NULL DEFAULT '{}'::jsonb,
  clinical_weight           NUMERIC(5, 2) NOT NULL DEFAULT 1.0,
  is_required               BOOLEAN NOT NULL DEFAULT true,
  is_visible                BOOLEAN NOT NULL DEFAULT true,
  is_active                 BOOLEAN NOT NULL DEFAULT true,
  created_at                TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at                TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_kb_question_templates_section
  ON public.kb_question_templates (section_id, is_active);

CREATE TRIGGER kb_question_templates_set_updated_at
  BEFORE UPDATE ON public.kb_question_templates
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE public.kb_question_templates IS
  'Plantillas de pregunta; section_id NULL = plantilla global por defecto';

-- ---------------------------------------------------------------------------
-- Per-symptom overrides (admin)
-- ---------------------------------------------------------------------------

CREATE TABLE public.kb_symptom_question_overrides (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  symptom_id          UUID NOT NULL UNIQUE REFERENCES public.kb_symptoms(id) ON DELETE CASCADE,
  input_type          public.question_input_type,
  question_text       TEXT,
  secondary_question_text TEXT,
  config              JSONB,
  clinical_weight     NUMERIC(5, 2),
  is_visible          BOOLEAN,
  is_required         BOOLEAN,
  sort_order          INT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER kb_symptom_question_overrides_set_updated_at
  BEFORE UPDATE ON public.kb_symptom_question_overrides
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Extend materialized questionnaire tables
-- ---------------------------------------------------------------------------

ALTER TABLE public.biomagnetic_questionnaires
  ADD COLUMN IF NOT EXISTS kb_fingerprint TEXT,
  ADD COLUMN IF NOT EXISTS kb_batch_id UUID REFERENCES public.kb_import_batches(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS symptom_count INT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS compiled_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_biomagnetic_questionnaires_fingerprint
  ON public.biomagnetic_questionnaires (kb_fingerprint);

ALTER TABLE public.biomagnetic_questions
  ADD COLUMN IF NOT EXISTS section_id UUID REFERENCES public.kb_questionnaire_sections(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS clinical_weight NUMERIC(5, 2) NOT NULL DEFAULT 1.0,
  ADD COLUMN IF NOT EXISTS is_visible BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS secondary_question_text TEXT,
  ADD COLUMN IF NOT EXISTS description TEXT;

CREATE INDEX IF NOT EXISTS idx_biomagnetic_questions_section
  ON public.biomagnetic_questions (questionnaire_id, section_id, order_index);

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

ALTER TABLE public.kb_questionnaire_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kb_symptom_category_mappings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kb_question_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kb_symptom_question_overrides ENABLE ROW LEVEL SECURITY;

CREATE POLICY kb_questionnaire_sections_select ON public.kb_questionnaire_sections
  FOR SELECT TO authenticated
  USING (is_active = true OR public.is_admin_or_therapist());

CREATE POLICY kb_questionnaire_sections_admin ON public.kb_questionnaire_sections
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY kb_symptom_category_mappings_select ON public.kb_symptom_category_mappings
  FOR SELECT TO authenticated
  USING (is_active = true OR public.is_admin_or_therapist());

CREATE POLICY kb_symptom_category_mappings_admin ON public.kb_symptom_category_mappings
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY kb_question_templates_select ON public.kb_question_templates
  FOR SELECT TO authenticated
  USING (is_active = true OR public.is_admin_or_therapist());

CREATE POLICY kb_question_templates_admin ON public.kb_question_templates
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY kb_symptom_question_overrides_select ON public.kb_symptom_question_overrides
  FOR SELECT TO authenticated
  USING (public.is_admin_or_therapist());

CREATE POLICY kb_symptom_question_overrides_admin ON public.kb_symptom_question_overrides
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

GRANT SELECT ON public.kb_questionnaire_sections TO authenticated, service_role;
GRANT SELECT ON public.kb_symptom_category_mappings TO authenticated, service_role;
GRANT SELECT ON public.kb_question_templates TO authenticated, service_role;
GRANT ALL ON public.kb_questionnaire_sections TO service_role;
GRANT ALL ON public.kb_symptom_category_mappings TO service_role;
GRANT ALL ON public.kb_question_templates TO service_role;
GRANT ALL ON public.kb_symptom_question_overrides TO service_role;
