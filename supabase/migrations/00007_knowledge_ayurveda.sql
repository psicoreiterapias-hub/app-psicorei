-- =============================================================================
-- Psicorei: Knowledge Base — Ayurveda
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Doshas
-- ---------------------------------------------------------------------------

CREATE TABLE knowledge.kb_doshas (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        TEXT NOT NULL UNIQUE,
  name        TEXT NOT NULL,
  description TEXT,
  traits      JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active   BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER kb_doshas_set_updated_at
  BEFORE UPDATE ON knowledge.kb_doshas
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Dosha questionnaire
-- ---------------------------------------------------------------------------

CREATE TABLE knowledge.kb_dosha_questions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_text   TEXT NOT NULL,
  order_index     INT NOT NULL DEFAULT 0,
  options         JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active       BOOLEAN NOT NULL DEFAULT true,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT kb_dosha_questions_options_array CHECK (jsonb_typeof(options) = 'array')
);

CREATE INDEX idx_kb_dosha_questions_active_order ON knowledge.kb_dosha_questions (is_active, order_index)
  WHERE is_active = true;

CREATE TRIGGER kb_dosha_questions_set_updated_at
  BEFORE UPDATE ON knowledge.kb_dosha_questions
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

COMMENT ON COLUMN knowledge.kb_dosha_questions.options IS
  'Array: [{ "value": "...", "label": "...", "dosha_weights": { "vata": 2, "pitta": 0, "kapha": 1 } }]';

-- ---------------------------------------------------------------------------
-- Dosha states
-- ---------------------------------------------------------------------------

CREATE TABLE knowledge.kb_dosha_states (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dosha_id        UUID NOT NULL REFERENCES knowledge.kb_doshas(id) ON DELETE CASCADE,
  state           public.dosha_state NOT NULL,
  description     TEXT,
  imbalance_signs TEXT[] NOT NULL DEFAULT '{}',
  is_active       BOOLEAN NOT NULL DEFAULT true,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (dosha_id, state)
);

CREATE INDEX idx_kb_dosha_states_dosha ON knowledge.kb_dosha_states (dosha_id);

-- ---------------------------------------------------------------------------
-- Ayurveda foods
-- ---------------------------------------------------------------------------

CREATE TABLE knowledge.kb_ayurveda_foods (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,
  category      public.food_category NOT NULL,
  dosha_effects JSONB NOT NULL DEFAULT '{}'::jsonb,
  season        TEXT,
  notes         TEXT,
  is_active     BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_kb_ayurveda_foods_category ON knowledge.kb_ayurveda_foods (category);
CREATE INDEX idx_kb_ayurveda_foods_active ON knowledge.kb_ayurveda_foods (is_active)
  WHERE is_active = true;
CREATE INDEX idx_kb_ayurveda_foods_dosha_effects ON knowledge.kb_ayurveda_foods USING GIN (dosha_effects);

CREATE TRIGGER kb_ayurveda_foods_set_updated_at
  BEFORE UPDATE ON knowledge.kb_ayurveda_foods
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Ayurveda habits
-- ---------------------------------------------------------------------------

CREATE TABLE knowledge.kb_ayurveda_habits (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dosha_id      UUID NOT NULL REFERENCES knowledge.kb_doshas(id) ON DELETE CASCADE,
  state         public.dosha_state NOT NULL,
  title         TEXT NOT NULL,
  description   TEXT NOT NULL,
  time_of_day   TEXT,
  is_active     BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_kb_ayurveda_habits_dosha_state ON knowledge.kb_ayurveda_habits (dosha_id, state);
CREATE INDEX idx_kb_ayurveda_habits_active ON knowledge.kb_ayurveda_habits (is_active)
  WHERE is_active = true;

CREATE TRIGGER kb_ayurveda_habits_set_updated_at
  BEFORE UPDATE ON knowledge.kb_ayurveda_habits
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Recommendation rules
-- ---------------------------------------------------------------------------

CREATE TABLE knowledge.kb_ayurveda_recommendation_rules (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dosha_id    UUID NOT NULL REFERENCES knowledge.kb_doshas(id) ON DELETE CASCADE,
  state       public.dosha_state NOT NULL,
  rule_type   public.ayurveda_rule_type NOT NULL,
  template    JSONB NOT NULL DEFAULT '{}'::jsonb,
  priority    INT NOT NULL DEFAULT 0,
  is_active   BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_kb_ayurveda_rules_lookup ON knowledge.kb_ayurveda_recommendation_rules (dosha_id, state, rule_type);
CREATE INDEX idx_kb_ayurveda_rules_active ON knowledge.kb_ayurveda_recommendation_rules (is_active)
  WHERE is_active = true;

CREATE TRIGGER kb_ayurveda_recommendation_rules_set_updated_at
  BEFORE UPDATE ON knowledge.kb_ayurveda_recommendation_rules
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();
