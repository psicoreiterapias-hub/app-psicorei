-- =============================================================================
-- Psicorei: Knowledge Base — Biomagnetismo
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Symptoms
-- ---------------------------------------------------------------------------

CREATE TABLE knowledge.kb_symptoms (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug            TEXT NOT NULL UNIQUE,
  label_user      TEXT NOT NULL,
  label_internal  TEXT,
  category        TEXT,
  aliases         TEXT[] NOT NULL DEFAULT '{}',
  is_active       BOOLEAN NOT NULL DEFAULT false,
  batch_id        UUID REFERENCES knowledge.kb_import_batches(id) ON DELETE SET NULL,
  version         INT NOT NULL DEFAULT 1,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_kb_symptoms_active ON knowledge.kb_symptoms (is_active) WHERE is_active = true;
CREATE INDEX idx_kb_symptoms_category ON knowledge.kb_symptoms (category);
CREATE INDEX idx_kb_symptoms_aliases ON knowledge.kb_symptoms USING GIN (aliases);
CREATE INDEX idx_kb_symptoms_batch_id ON knowledge.kb_symptoms (batch_id);

CREATE TRIGGER kb_symptoms_set_updated_at
  BEFORE UPDATE ON knowledge.kb_symptoms
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE knowledge.kb_symptoms IS 'Síntomas de la base de conocimiento biomagnética';

-- ---------------------------------------------------------------------------
-- Wellness patterns (NOT diseases — user-facing wellness areas)
-- ---------------------------------------------------------------------------

CREATE TABLE knowledge.kb_wellness_patterns (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug                  TEXT NOT NULL UNIQUE,
  internal_reference    TEXT,
  wellness_area         TEXT NOT NULL,
  user_description      TEXT NOT NULL,
  priority_weight       NUMERIC(5, 2) NOT NULL DEFAULT 1.0,
  therapist_notes       TEXT,
  is_active             BOOLEAN NOT NULL DEFAULT false,
  batch_id              UUID REFERENCES knowledge.kb_import_batches(id) ON DELETE SET NULL,
  version               INT NOT NULL DEFAULT 1,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_kb_wellness_patterns_active ON knowledge.kb_wellness_patterns (is_active)
  WHERE is_active = true;
CREATE INDEX idx_kb_wellness_patterns_area ON knowledge.kb_wellness_patterns (wellness_area);
CREATE INDEX idx_kb_wellness_patterns_batch_id ON knowledge.kb_wellness_patterns (batch_id);

CREATE TRIGGER kb_wellness_patterns_set_updated_at
  BEFORE UPDATE ON knowledge.kb_wellness_patterns
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE knowledge.kb_wellness_patterns IS
  'Patrones de bienestar. internal_reference solo visible admin/terapeuta';

-- ---------------------------------------------------------------------------
-- Symptom ↔ Pattern links
-- ---------------------------------------------------------------------------

CREATE TABLE knowledge.kb_symptom_pattern_links (
  symptom_id    UUID NOT NULL REFERENCES knowledge.kb_symptoms(id) ON DELETE CASCADE,
  pattern_id    UUID NOT NULL REFERENCES knowledge.kb_wellness_patterns(id) ON DELETE CASCADE,
  match_weight  NUMERIC(4, 3) NOT NULL DEFAULT 1.0
    CHECK (match_weight >= 0 AND match_weight <= 1),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (symptom_id, pattern_id)
);

CREATE INDEX idx_kb_symptom_pattern_links_pattern ON knowledge.kb_symptom_pattern_links (pattern_id);
CREATE INDEX idx_kb_symptom_pattern_links_weight ON knowledge.kb_symptom_pattern_links (match_weight DESC);

-- ---------------------------------------------------------------------------
-- Biomagnetic pairs (admin/therapist ONLY)
-- ---------------------------------------------------------------------------

CREATE TABLE knowledge.kb_biomagnetic_pairs (
  id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pattern_id                  UUID NOT NULL REFERENCES knowledge.kb_wellness_patterns(id) ON DELETE CASCADE,
  pair_code                   TEXT,
  point_a                     TEXT NOT NULL,
  point_b                     TEXT NOT NULL,
  duration_minutes            INT CHECK (duration_minutes IS NULL OR duration_minutes > 0),
  observations                TEXT,
  therapist_recommendations   TEXT,
  is_active                   BOOLEAN NOT NULL DEFAULT false,
  batch_id                    UUID REFERENCES knowledge.kb_import_batches(id) ON DELETE SET NULL,
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_kb_biomagnetic_pairs_pattern ON knowledge.kb_biomagnetic_pairs (pattern_id);
CREATE INDEX idx_kb_biomagnetic_pairs_active ON knowledge.kb_biomagnetic_pairs (is_active)
  WHERE is_active = true;

CREATE TRIGGER kb_biomagnetic_pairs_set_updated_at
  BEFORE UPDATE ON knowledge.kb_biomagnetic_pairs
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE knowledge.kb_biomagnetic_pairs IS
  'Pares biomagnéticos — acceso restringido a admin y terapeutas';

-- ---------------------------------------------------------------------------
-- User-facing recommendations
-- ---------------------------------------------------------------------------

CREATE TABLE knowledge.kb_user_recommendations (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type        public.recommendation_type NOT NULL,
  title       TEXT NOT NULL,
  body        TEXT NOT NULL,
  priority    INT NOT NULL DEFAULT 0,
  is_active   BOOLEAN NOT NULL DEFAULT true,
  batch_id    UUID REFERENCES knowledge.kb_import_batches(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_kb_user_recommendations_type ON knowledge.kb_user_recommendations (type, priority DESC);
CREATE INDEX idx_kb_user_recommendations_active ON knowledge.kb_user_recommendations (is_active)
  WHERE is_active = true;

CREATE TRIGGER kb_user_recommendations_set_updated_at
  BEFORE UPDATE ON knowledge.kb_user_recommendations
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Pattern ↔ Recommendation links
-- ---------------------------------------------------------------------------

CREATE TABLE knowledge.kb_pattern_recommendation_links (
  pattern_id          UUID NOT NULL REFERENCES knowledge.kb_wellness_patterns(id) ON DELETE CASCADE,
  recommendation_id   UUID NOT NULL REFERENCES knowledge.kb_user_recommendations(id) ON DELETE CASCADE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (pattern_id, recommendation_id)
);

CREATE INDEX idx_kb_pattern_recommendation_links_rec ON knowledge.kb_pattern_recommendation_links (recommendation_id);
