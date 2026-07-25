-- Psicorei full schema - generated 2026-07-25 16:51

-- =============================================================================
-- FILE: 00001_init_extensions_schemas_enums.sql
-- =============================================================================

-- =============================================================================
-- Psicorei: Extensions, Schemas, Enums
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA extensions;

-- ---------------------------------------------------------------------------
-- Schemas
-- ---------------------------------------------------------------------------

CREATE SCHEMA IF NOT EXISTS knowledge;
CREATE SCHEMA IF NOT EXISTS admin;

COMMENT ON SCHEMA knowledge IS 'Base de conocimiento: biomagnetismo y ayurveda';
COMMENT ON SCHEMA admin IS 'Auditoría e importaciones administrativas';

GRANT USAGE ON SCHEMA knowledge TO postgres, anon, authenticated, service_role;
GRANT USAGE ON SCHEMA admin TO postgres, anon, authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Enums (public)
-- ---------------------------------------------------------------------------

CREATE TYPE public.user_role AS ENUM (
  'user',
  'psicorei_admin',
  'therapist'
);

CREATE TYPE public.gender_type AS ENUM (
  'male',
  'female',
  'other',
  'prefer_not_to_say'
);

CREATE TYPE public.subscription_status AS ENUM (
  'active',
  'canceled',
  'past_due',
  'trialing',
  'incomplete'
);

CREATE TYPE public.quota_type AS ENUM (
  'biomagnetic_eval',
  'ayurveda_eval',
  'ai_chat'
);

CREATE TYPE public.evaluation_status AS ENUM (
  'in_progress',
  'completed',
  'archived'
);

CREATE TYPE public.question_input_type AS ENUM (
  'boolean',
  'scale',
  'multi_select'
);

CREATE TYPE public.recommendation_type AS ENUM (
  'habit',
  'nutrition',
  'lifestyle',
  'disclaimer'
);

CREATE TYPE public.dosha_state AS ENUM (
  'balanced',
  'aggravated',
  'depleted'
);

CREATE TYPE public.imbalance_level AS ENUM (
  'mild',
  'moderate',
  'significant'
);

CREATE TYPE public.food_category AS ENUM (
  'recommended',
  'moderate',
  'avoid'
);

CREATE TYPE public.ayurveda_rule_type AS ENUM (
  'food',
  'habit',
  'lifestyle'
);

CREATE TYPE public.timeline_event_type AS ENUM (
  'biomagnetic_eval',
  'ayurveda_eval',
  'recommendation',
  'milestone'
);

CREATE TYPE public.message_channel AS ENUM (
  'email',
  'in_app',
  'push'
);

CREATE TYPE public.message_status AS ENUM (
  'pending',
  'sent',
  'failed'
);

-- ---------------------------------------------------------------------------
-- Enums (knowledge)
-- ---------------------------------------------------------------------------

CREATE TYPE knowledge.import_batch_status AS ENUM (
  'uploaded',
  'processing',
  'review',
  'published',
  'rejected'
);


-- =============================================================================
-- FILE: 00002_helper_functions.sql
-- =============================================================================

-- =============================================================================
-- Psicorei: Helper functions (no table dependencies)
-- =============================================================================

-- Auto-update updated_at column
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;


-- =============================================================================
-- FILE: 00003_profiles_and_auth.sql
-- =============================================================================

-- =============================================================================
-- Psicorei: Profiles, Roles, Auth integration
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Profiles (extends auth.users)
-- ---------------------------------------------------------------------------

CREATE TABLE public.profiles (
  id              UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email           TEXT NOT NULL,
  full_name       TEXT,
  birth_date      DATE,
  gender          public.gender_type,
  timezone        TEXT NOT NULL DEFAULT 'America/Mexico_City',
  locale          TEXT NOT NULL DEFAULT 'es',
  avatar_url      TEXT,
  onboarding_completed BOOLEAN NOT NULL DEFAULT false,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_profiles_email ON public.profiles (email);

CREATE TRIGGER profiles_set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE public.profiles IS 'Perfil extendido del usuario vinculado a auth.users';

-- ---------------------------------------------------------------------------
-- User roles (RBAC)
-- ---------------------------------------------------------------------------

CREATE TABLE public.user_roles (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role        public.user_role NOT NULL DEFAULT 'user',
  granted_by  UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

CREATE INDEX idx_user_roles_user_id ON public.user_roles (user_id);
CREATE INDEX idx_user_roles_role ON public.user_roles (role);

COMMENT ON TABLE public.user_roles IS 'Roles RBAC: user, psicorei_admin, therapist';

-- ---------------------------------------------------------------------------
-- RLS helper functions (require user_roles table — must be defined after it)
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.is_admin_or_therapist()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = auth.uid()
      AND role IN ('psicorei_admin', 'therapist')
  );
$$;

CREATE OR REPLACE FUNCTION public.is_psicorei_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = auth.uid()
      AND role = 'psicorei_admin'
  );
$$;

GRANT EXECUTE ON FUNCTION public.is_admin_or_therapist() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_psicorei_admin() TO authenticated;

COMMENT ON FUNCTION public.is_admin_or_therapist IS
  'Returns true if the authenticated user has psicorei_admin or therapist role';

COMMENT ON FUNCTION public.is_psicorei_admin IS
  'Returns true if the authenticated user has psicorei_admin role';

-- ---------------------------------------------------------------------------
-- Auth trigger: create profile + default role on signup
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', '')
  );

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user');

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

COMMENT ON FUNCTION public.handle_new_user IS
  'Crea perfil y rol user automáticamente al registrarse. Suscripción se asigna en 00004.';



-- =============================================================================
-- FILE: 00004_subscriptions_and_quotas.sql
-- =============================================================================

-- =============================================================================
-- Psicorei: Subscriptions, quotas, feature flags
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Subscription plans
-- ---------------------------------------------------------------------------

CREATE TABLE public.subscription_plans (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        TEXT NOT NULL UNIQUE,
  name        TEXT NOT NULL,
  description TEXT,
  limits      JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active   BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER subscription_plans_set_updated_at
  BEFORE UPDATE ON public.subscription_plans
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE public.subscription_plans IS 'Planes free y premium con límites en JSONB';
COMMENT ON COLUMN public.subscription_plans.limits IS
  'Ej: {"biomagnetic_eval_per_month": 1, "ayurveda_eval_per_month": null, "weekly_messages": true}';

-- ---------------------------------------------------------------------------
-- User subscriptions
-- ---------------------------------------------------------------------------

CREATE TABLE public.user_subscriptions (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                 UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  plan_id                 UUID NOT NULL REFERENCES public.subscription_plans(id),
  stripe_customer_id      TEXT,
  stripe_subscription_id  TEXT,
  status                  public.subscription_status NOT NULL DEFAULT 'active',
  current_period_start    TIMESTAMPTZ,
  current_period_end      TIMESTAMPTZ,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_user_subscriptions_plan_id ON public.user_subscriptions (plan_id);
CREATE INDEX idx_user_subscriptions_status ON public.user_subscriptions (status);
CREATE INDEX idx_user_subscriptions_stripe_customer ON public.user_subscriptions (stripe_customer_id)
  WHERE stripe_customer_id IS NOT NULL;

CREATE TRIGGER user_subscriptions_set_updated_at
  BEFORE UPDATE ON public.user_subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Usage quotas
-- ---------------------------------------------------------------------------

CREATE TABLE public.usage_quotas (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  quota_type    public.quota_type NOT NULL,
  period_start  DATE NOT NULL,
  period_end    DATE NOT NULL,
  used_count    INT NOT NULL DEFAULT 0 CHECK (used_count >= 0),
  limit_count   INT NOT NULL CHECK (limit_count >= 0),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, quota_type, period_start)
);

CREATE INDEX idx_usage_quotas_user_period ON public.usage_quotas (user_id, quota_type, period_start DESC);

CREATE TRIGGER usage_quotas_set_updated_at
  BEFORE UPDATE ON public.usage_quotas
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE public.usage_quotas IS 'Control de cuotas por periodo (evaluaciones mensuales free, etc.)';

-- ---------------------------------------------------------------------------
-- Feature flags (Premium-ready)
-- ---------------------------------------------------------------------------

CREATE TABLE public.feature_flags (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug              TEXT NOT NULL UNIQUE,
  name              TEXT NOT NULL,
  description       TEXT,
  enabled_globally  BOOLEAN NOT NULL DEFAULT false,
  plan_requirements TEXT[] NOT NULL DEFAULT '{}',
  config            JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER feature_flags_set_updated_at
  BEFORE UPDATE ON public.feature_flags
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.user_feature_overrides (
  user_id       UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  feature_slug  TEXT NOT NULL REFERENCES public.feature_flags(slug) ON DELETE CASCADE,
  enabled       BOOLEAN NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, feature_slug)
);

CREATE INDEX idx_user_feature_overrides_user ON public.user_feature_overrides (user_id);

-- ---------------------------------------------------------------------------
-- Assign free plan on signup
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.assign_default_subscription(p_user_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_plan_id UUID;
BEGIN
  SELECT id INTO v_plan_id
  FROM public.subscription_plans
  WHERE slug = 'free' AND is_active = true
  LIMIT 1;

  IF v_plan_id IS NOT NULL THEN
    INSERT INTO public.user_subscriptions (user_id, plan_id, status)
    VALUES (p_user_id, v_plan_id, 'active')
    ON CONFLICT (user_id) DO NOTHING;
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', '')
  );

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user');

  PERFORM public.assign_default_subscription(NEW.id);

  RETURN NEW;
END;
$$;


-- =============================================================================
-- FILE: 00005_knowledge_import.sql
-- =============================================================================

-- =============================================================================
-- Psicorei: Knowledge Base — Import batches
-- =============================================================================

CREATE TABLE knowledge.kb_import_batches (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_filename       TEXT NOT NULL,
  source_storage_path   TEXT NOT NULL,
  status                knowledge.import_batch_status NOT NULL DEFAULT 'uploaded',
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

CREATE INDEX idx_kb_import_batches_status ON knowledge.kb_import_batches (status);
CREATE INDEX idx_kb_import_batches_imported_by ON knowledge.kb_import_batches (imported_by);
CREATE INDEX idx_kb_import_batches_created_at ON knowledge.kb_import_batches (created_at DESC);

CREATE TRIGGER kb_import_batches_set_updated_at
  BEFORE UPDATE ON knowledge.kb_import_batches
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE knowledge.kb_import_batches IS
  'Lotes de importación PDF → IA → revisión → publicación';

-- ---------------------------------------------------------------------------
-- Wellness area mappings (configurable)
-- ---------------------------------------------------------------------------

CREATE TABLE knowledge.kb_wellness_area_mappings (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  area_slug   TEXT NOT NULL UNIQUE,
  area_label  TEXT NOT NULL,
  categories  TEXT[] NOT NULL DEFAULT '{}',
  sort_order  INT NOT NULL DEFAULT 0,
  is_active   BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_kb_wellness_area_mappings_active ON knowledge.kb_wellness_area_mappings (is_active, sort_order);

COMMENT ON TABLE knowledge.kb_wellness_area_mappings IS
  'Mapeo de categorías internas a áreas de bienestar visibles al usuario';


-- =============================================================================
-- FILE: 00006_knowledge_biomagnetic.sql
-- =============================================================================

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


-- =============================================================================
-- FILE: 00007_knowledge_ayurveda.sql
-- =============================================================================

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


-- =============================================================================
-- FILE: 00008_biomagnetic_evaluations.sql
-- =============================================================================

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


-- =============================================================================
-- FILE: 00009_ayurveda_evaluations.sql
-- =============================================================================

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


-- =============================================================================
-- FILE: 00010_system_tables.sql
-- =============================================================================

-- =============================================================================
-- Psicorei: Notifications, Timeline, Audit
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Weekly messages
-- ---------------------------------------------------------------------------

CREATE TABLE public.weekly_messages (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content     JSONB NOT NULL DEFAULT '{}'::jsonb,
  sent_at     TIMESTAMPTZ,
  channel     public.message_channel NOT NULL DEFAULT 'in_app',
  status      public.message_status NOT NULL DEFAULT 'pending',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_weekly_messages_user ON public.weekly_messages (user_id, created_at DESC);
CREATE INDEX idx_weekly_messages_pending ON public.weekly_messages (status, created_at)
  WHERE status = 'pending';

-- ---------------------------------------------------------------------------
-- Wellness timeline
-- ---------------------------------------------------------------------------

CREATE TABLE public.user_wellness_timeline (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  event_type    public.timeline_event_type NOT NULL,
  reference_id  UUID,
  summary       JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_user_wellness_timeline_user ON public.user_wellness_timeline (user_id, created_at DESC);
CREATE INDEX idx_user_wellness_timeline_type ON public.user_wellness_timeline (user_id, event_type);

-- ---------------------------------------------------------------------------
-- Audit logs (admin schema)
-- ---------------------------------------------------------------------------

CREATE TABLE admin.audit_logs (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id      UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action        TEXT NOT NULL,
  entity_type   TEXT NOT NULL,
  entity_id     UUID,
  payload       JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_address    INET,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_audit_logs_actor ON admin.audit_logs (actor_id, created_at DESC);
CREATE INDEX idx_audit_logs_entity ON admin.audit_logs (entity_type, entity_id);
CREATE INDEX idx_audit_logs_created_at ON admin.audit_logs (created_at DESC);

COMMENT ON TABLE admin.audit_logs IS 'Log inmutable de acciones administrativas';

-- ---------------------------------------------------------------------------
-- Quota helper: consume evaluation quota
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.consume_quota(
  p_user_id UUID,
  p_quota_type public.quota_type,
  p_period_start DATE,
  p_period_end DATE,
  p_limit_count INT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_used INT;
BEGIN
  INSERT INTO public.usage_quotas (user_id, quota_type, period_start, period_end, used_count, limit_count)
  VALUES (p_user_id, p_quota_type, p_period_start, p_period_end, 0, p_limit_count)
  ON CONFLICT (user_id, quota_type, period_start) DO NOTHING;

  UPDATE public.usage_quotas
  SET used_count = used_count + 1,
      updated_at = now()
  WHERE user_id = p_user_id
    AND quota_type = p_quota_type
    AND period_start = p_period_start
    AND used_count < limit_count
  RETURNING used_count INTO v_used;

  RETURN FOUND;
END;
$$;

GRANT EXECUTE ON FUNCTION public.consume_quota(UUID, public.quota_type, DATE, DATE, INT) TO authenticated;

-- ---------------------------------------------------------------------------
-- Audit helper
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION admin.log_audit(
  p_action TEXT,
  p_entity_type TEXT,
  p_entity_id UUID DEFAULT NULL,
  p_payload JSONB DEFAULT '{}'::jsonb
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = admin, public
AS $$
DECLARE
  v_id UUID;
BEGIN
  INSERT INTO admin.audit_logs (actor_id, action, entity_type, entity_id, payload)
  VALUES (auth.uid(), p_action, p_entity_type, p_entity_id, p_payload)
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$;

GRANT EXECUTE ON FUNCTION admin.log_audit(TEXT, TEXT, UUID, JSONB) TO authenticated;


-- =============================================================================
-- FILE: 00011_views.sql
-- =============================================================================

-- =============================================================================
-- Psicorei: Views — separación usuario vs terapeuta
-- =============================================================================

CREATE VIEW public.biomagnetic_results_user
WITH (security_invoker = true)
AS
SELECT
  id,
  evaluation_id,
  overall_score,
  wellness_areas,
  user_recommendations,
  suggest_professional,
  engine_version,
  disclaimer,
  created_at
FROM public.biomagnetic_results;

COMMENT ON VIEW public.biomagnetic_results_user IS
  'Vista filtrada para usuarios finales — sin datos clínicos internos';

CREATE VIEW public.biomagnetic_results_therapist
WITH (security_invoker = true)
AS
SELECT
  br.id,
  br.evaluation_id,
  br.overall_score,
  br.wellness_areas,
  br.user_recommendations,
  br.suggest_professional,
  br.engine_version,
  br.disclaimer,
  br.created_at,
  bte.matched_pattern_ids,
  bte.therapist_view,
  be.user_id,
  be.completed_at AS evaluation_completed_at,
  p.full_name AS user_full_name,
  p.email AS user_email
FROM public.biomagnetic_results br
JOIN public.biomagnetic_evaluations be ON be.id = br.evaluation_id
JOIN public.profiles p ON p.id = be.user_id
LEFT JOIN public.biomagnetic_therapist_extensions bte ON bte.evaluation_id = br.evaluation_id;

COMMENT ON VIEW public.biomagnetic_results_therapist IS
  'Vista completa con pares biomagnéticos — solo admin/terapeuta';

CREATE VIEW public.user_biomagnetic_history
WITH (security_invoker = true)
AS
SELECT
  be.id AS evaluation_id,
  be.user_id,
  be.status,
  be.started_at,
  be.completed_at,
  br.overall_score,
  br.wellness_areas,
  br.suggest_professional,
  br.created_at AS result_created_at
FROM public.biomagnetic_evaluations be
LEFT JOIN public.biomagnetic_results_user br ON br.evaluation_id = be.id
WHERE be.status = 'completed';

CREATE VIEW public.user_ayurveda_history
WITH (security_invoker = true)
AS
SELECT
  ae.id AS evaluation_id,
  ae.user_id,
  ae.status,
  ae.started_at,
  ae.completed_at,
  ar.predominant_dosha,
  ar.secondary_dosha,
  ar.current_state,
  ar.imbalance_level,
  ar.dosha_scores,
  ar.created_at AS result_created_at
FROM public.ayurveda_evaluations ae
LEFT JOIN public.ayurveda_results ar ON ar.evaluation_id = ae.id
WHERE ae.status = 'completed';

GRANT SELECT ON public.biomagnetic_results_user TO authenticated;
GRANT SELECT ON public.biomagnetic_results_therapist TO authenticated;
GRANT SELECT ON public.user_biomagnetic_history TO authenticated;
GRANT SELECT ON public.user_ayurveda_history TO authenticated;


-- =============================================================================
-- FILE: 00012_row_level_security.sql
-- =============================================================================

-- =============================================================================
-- Psicorei: Row Level Security — Enable + Policies
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Enable RLS on all tables
-- ---------------------------------------------------------------------------

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usage_quotas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feature_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_feature_overrides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biomagnetic_questionnaires ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biomagnetic_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biomagnetic_evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biomagnetic_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biomagnetic_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biomagnetic_therapist_extensions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ayurveda_evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ayurveda_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ayurveda_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_wellness_timeline ENABLE ROW LEVEL SECURITY;

ALTER TABLE knowledge.kb_import_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge.kb_wellness_area_mappings ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge.kb_symptoms ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge.kb_wellness_patterns ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge.kb_symptom_pattern_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge.kb_biomagnetic_pairs ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge.kb_user_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge.kb_pattern_recommendation_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge.kb_doshas ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge.kb_dosha_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge.kb_dosha_states ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge.kb_ayurveda_foods ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge.kb_ayurveda_habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge.kb_ayurveda_recommendation_rules ENABLE ROW LEVEL SECURITY;

ALTER TABLE admin.audit_logs ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- PROFILES
-- ---------------------------------------------------------------------------

CREATE POLICY profiles_select_own ON public.profiles
  FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.is_admin_or_therapist());

CREATE POLICY profiles_update_own ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY profiles_admin_all ON public.profiles
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

-- ---------------------------------------------------------------------------
-- USER ROLES
-- ---------------------------------------------------------------------------

CREATE POLICY user_roles_select_own ON public.user_roles
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_psicorei_admin());

CREATE POLICY user_roles_admin_manage ON public.user_roles
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

-- ---------------------------------------------------------------------------
-- SUBSCRIPTIONS
-- ---------------------------------------------------------------------------

CREATE POLICY subscription_plans_select_all ON public.subscription_plans
  FOR SELECT TO authenticated
  USING (is_active = true OR public.is_psicorei_admin());

CREATE POLICY subscription_plans_admin ON public.subscription_plans
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY user_subscriptions_select_own ON public.user_subscriptions
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_psicorei_admin());

CREATE POLICY user_subscriptions_admin ON public.user_subscriptions
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

-- ---------------------------------------------------------------------------
-- USAGE QUOTAS
-- ---------------------------------------------------------------------------

CREATE POLICY usage_quotas_select_own ON public.usage_quotas
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_psicorei_admin());

CREATE POLICY usage_quotas_update_own ON public.usage_quotas
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY usage_quotas_admin ON public.usage_quotas
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

-- ---------------------------------------------------------------------------
-- FEATURE FLAGS
-- ---------------------------------------------------------------------------

CREATE POLICY feature_flags_select ON public.feature_flags
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY feature_flags_admin ON public.feature_flags
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY user_feature_overrides_select_own ON public.user_feature_overrides
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_psicorei_admin());

CREATE POLICY user_feature_overrides_admin ON public.user_feature_overrides
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

-- ---------------------------------------------------------------------------
-- BIOMagnetic QUESTIONNAIRES (read active for all authenticated)
-- ---------------------------------------------------------------------------

CREATE POLICY biomagnetic_questionnaires_select ON public.biomagnetic_questionnaires
  FOR SELECT TO authenticated
  USING (is_active = true OR public.is_admin_or_therapist());

CREATE POLICY biomagnetic_questionnaires_admin ON public.biomagnetic_questionnaires
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY biomagnetic_questions_select ON public.biomagnetic_questions
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.biomagnetic_questionnaires q
      WHERE q.id = questionnaire_id AND (q.is_active = true OR public.is_admin_or_therapist())
    )
  );

CREATE POLICY biomagnetic_questions_admin ON public.biomagnetic_questions
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

-- ---------------------------------------------------------------------------
-- BIOMagnetic EVALUATIONS
-- ---------------------------------------------------------------------------

CREATE POLICY biomagnetic_evaluations_select_own ON public.biomagnetic_evaluations
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_admin_or_therapist());

CREATE POLICY biomagnetic_evaluations_insert_own ON public.biomagnetic_evaluations
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY biomagnetic_evaluations_update_own ON public.biomagnetic_evaluations
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid() AND status = 'in_progress')
  WITH CHECK (user_id = auth.uid());

CREATE POLICY biomagnetic_evaluations_admin ON public.biomagnetic_evaluations
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

-- ---------------------------------------------------------------------------
-- BIOMagnetic RESPONSES
-- ---------------------------------------------------------------------------

CREATE POLICY biomagnetic_responses_select ON public.biomagnetic_responses
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.biomagnetic_evaluations e
      WHERE e.id = evaluation_id
        AND (e.user_id = auth.uid() OR public.is_admin_or_therapist())
    )
  );

CREATE POLICY biomagnetic_responses_insert ON public.biomagnetic_responses
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.biomagnetic_evaluations e
      WHERE e.id = evaluation_id
        AND e.user_id = auth.uid()
        AND e.status = 'in_progress'
    )
  );

CREATE POLICY biomagnetic_responses_update ON public.biomagnetic_responses
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.biomagnetic_evaluations e
      WHERE e.id = evaluation_id
        AND e.user_id = auth.uid()
        AND e.status = 'in_progress'
    )
  );

-- ---------------------------------------------------------------------------
-- BIOMagnetic RESULTS — critical separation
-- ---------------------------------------------------------------------------

-- Users: SELECT own rows only (API should use biomagnetic_results_user view)
CREATE POLICY biomagnetic_results_select_own ON public.biomagnetic_results
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.biomagnetic_evaluations e
      WHERE e.id = evaluation_id AND e.user_id = auth.uid()
    )
    OR public.is_admin_or_therapist()
  );

-- Insert/update only via service role or admin (engine runs server-side)
CREATE POLICY biomagnetic_results_admin_write ON public.biomagnetic_results
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

-- ---------------------------------------------------------------------------
-- AYURVEDA EVALUATIONS
-- ---------------------------------------------------------------------------

CREATE POLICY ayurveda_evaluations_select_own ON public.ayurveda_evaluations
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_admin_or_therapist());

CREATE POLICY ayurveda_evaluations_insert_own ON public.ayurveda_evaluations
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY ayurveda_evaluations_update_own ON public.ayurveda_evaluations
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid() AND status = 'in_progress')
  WITH CHECK (user_id = auth.uid());

CREATE POLICY ayurveda_evaluations_admin ON public.ayurveda_evaluations
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY ayurveda_responses_select ON public.ayurveda_responses
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.ayurveda_evaluations e
      WHERE e.id = evaluation_id
        AND (e.user_id = auth.uid() OR public.is_admin_or_therapist())
    )
  );

CREATE POLICY ayurveda_responses_insert ON public.ayurveda_responses
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.ayurveda_evaluations e
      WHERE e.id = evaluation_id
        AND e.user_id = auth.uid()
        AND e.status = 'in_progress'
    )
  );

CREATE POLICY ayurveda_responses_update ON public.ayurveda_responses
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.ayurveda_evaluations e
      WHERE e.id = evaluation_id
        AND e.user_id = auth.uid()
        AND e.status = 'in_progress'
    )
  );

CREATE POLICY ayurveda_results_select_own ON public.ayurveda_results
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.ayurveda_evaluations e
      WHERE e.id = evaluation_id AND e.user_id = auth.uid()
    )
    OR public.is_admin_or_therapist()
  );

CREATE POLICY ayurveda_results_admin_write ON public.ayurveda_results
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

-- ---------------------------------------------------------------------------
-- WEEKLY MESSAGES & TIMELINE
-- ---------------------------------------------------------------------------

CREATE POLICY weekly_messages_select_own ON public.weekly_messages
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_psicorei_admin());

CREATE POLICY weekly_messages_admin ON public.weekly_messages
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY timeline_select_own ON public.user_wellness_timeline
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_admin_or_therapist());

CREATE POLICY timeline_insert_own ON public.user_wellness_timeline
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() OR public.is_psicorei_admin());

-- ---------------------------------------------------------------------------
-- KNOWLEDGE BASE — Import (admin only)
-- ---------------------------------------------------------------------------

CREATE POLICY kb_import_batches_admin ON knowledge.kb_import_batches
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

-- Symptoms, patterns, pairs: admin full access; NO user direct read on sensitive tables
CREATE POLICY kb_symptoms_admin ON knowledge.kb_symptoms
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY kb_wellness_patterns_admin ON knowledge.kb_wellness_patterns
  FOR ALL TO authenticated
  USING (public.is_admin_or_therapist())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY kb_symptom_pattern_links_admin ON knowledge.kb_symptom_pattern_links
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

-- Biomagnetic pairs: STRICT — admin and therapist only
CREATE POLICY kb_biomagnetic_pairs_therapist ON knowledge.kb_biomagnetic_pairs
  FOR SELECT TO authenticated
  USING (public.is_admin_or_therapist());

CREATE POLICY kb_biomagnetic_pairs_admin_write ON knowledge.kb_biomagnetic_pairs
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY kb_user_recommendations_admin ON knowledge.kb_user_recommendations
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY kb_pattern_recommendation_links_admin ON knowledge.kb_pattern_recommendation_links
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY kb_wellness_area_mappings_select ON knowledge.kb_wellness_area_mappings
  FOR SELECT TO authenticated
  USING (is_active = true OR public.is_admin_or_therapist());

CREATE POLICY kb_wellness_area_mappings_admin ON knowledge.kb_wellness_area_mappings
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

-- ---------------------------------------------------------------------------
-- KNOWLEDGE BASE — Ayurveda (read reference data)
-- ---------------------------------------------------------------------------

CREATE POLICY kb_doshas_select ON knowledge.kb_doshas
  FOR SELECT TO authenticated
  USING (is_active = true OR public.is_admin_or_therapist());

CREATE POLICY kb_doshas_admin ON knowledge.kb_doshas
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY kb_dosha_questions_select ON knowledge.kb_dosha_questions
  FOR SELECT TO authenticated
  USING (is_active = true OR public.is_admin_or_therapist());

CREATE POLICY kb_dosha_questions_admin ON knowledge.kb_dosha_questions
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY kb_dosha_states_select ON knowledge.kb_dosha_states
  FOR SELECT TO authenticated
  USING (is_active = true OR public.is_admin_or_therapist());

CREATE POLICY kb_dosha_states_admin ON knowledge.kb_dosha_states
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY kb_ayurveda_foods_select ON knowledge.kb_ayurveda_foods
  FOR SELECT TO authenticated
  USING (is_active = true OR public.is_admin_or_therapist());

CREATE POLICY kb_ayurveda_foods_admin ON knowledge.kb_ayurveda_foods
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY kb_ayurveda_habits_select ON knowledge.kb_ayurveda_habits
  FOR SELECT TO authenticated
  USING (is_active = true OR public.is_admin_or_therapist());

CREATE POLICY kb_ayurveda_habits_admin ON knowledge.kb_ayurveda_habits
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

CREATE POLICY kb_ayurveda_rules_select ON knowledge.kb_ayurveda_recommendation_rules
  FOR SELECT TO authenticated
  USING (is_active = true OR public.is_admin_or_therapist());

CREATE POLICY kb_ayurveda_rules_admin ON knowledge.kb_ayurveda_recommendation_rules
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

-- ---------------------------------------------------------------------------
-- AUDIT LOGS (admin read, insert via function)
-- ---------------------------------------------------------------------------

CREATE POLICY audit_logs_select_admin ON admin.audit_logs
  FOR SELECT TO authenticated
  USING (public.is_psicorei_admin());

CREATE POLICY audit_logs_insert ON admin.audit_logs
  FOR INSERT TO authenticated
  WITH CHECK (public.is_admin_or_therapist());

-- ---------------------------------------------------------------------------
-- Table grants (required for custom schemas)
-- ---------------------------------------------------------------------------

GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA knowledge TO authenticated;
GRANT SELECT, INSERT ON ALL TABLES IN SCHEMA admin TO authenticated;

GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL TABLES IN SCHEMA knowledge TO service_role;
GRANT ALL ON ALL TABLES IN SCHEMA admin TO service_role;

GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA knowledge TO authenticated;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA knowledge GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA admin GRANT SELECT, INSERT ON TABLES TO authenticated;


-- =============================================================================
-- FILE: 00013_seed_data.sql
-- =============================================================================

-- =============================================================================
-- Psicorei: Seed data — planes, doshas, áreas, feature flags
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Subscription plans
-- ---------------------------------------------------------------------------

INSERT INTO public.subscription_plans (slug, name, description, limits, is_active)
VALUES
  (
    'free',
    'Plan Gratuito',
    'Acceso básico a evaluaciones y recomendaciones',
    '{
      "biomagnetic_eval_per_month": 1,
      "ayurveda_eval_per_month": null,
      "weekly_messages": true,
      "history_basic": true,
      "ai_psicorei": false,
      "advanced_reports": false,
      "reminders": false
    }'::jsonb,
    true
  ),
  (
    'premium',
    'Plan Premium',
    'Evaluaciones frecuentes, IA Psicorei y seguimiento avanzado',
    '{
      "biomagnetic_eval_per_month": 4,
      "ayurveda_eval_per_month": null,
      "weekly_messages": true,
      "history_basic": true,
      "ai_psicorei": true,
      "advanced_reports": true,
      "reminders": true
    }'::jsonb,
    true
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  limits = EXCLUDED.limits,
  is_active = EXCLUDED.is_active;

-- ---------------------------------------------------------------------------
-- Feature flags (Premium-ready)
-- ---------------------------------------------------------------------------

INSERT INTO public.feature_flags (slug, name, description, enabled_globally, plan_requirements, config)
VALUES
  (
    'ai_psicorei',
    'IA Psicorei',
    'Asistente de bienestar con inteligencia artificial',
    false,
    ARRAY['premium'],
    '{}'::jsonb
  ),
  (
    'weekly_evaluations',
    'Evaluaciones semanales',
    'Permite evaluaciones biomagnéticas semanales',
    false,
    ARRAY['premium'],
    '{}'::jsonb
  ),
  (
    'advanced_reports',
    'Reportes avanzados',
    'Reportes de evolución y comparativas',
    false,
    ARRAY['premium'],
    '{}'::jsonb
  ),
  (
    'reminders',
    'Recordatorios',
    'Recordatorios de evaluaciones y hábitos',
    false,
    ARRAY['premium'],
    '{}'::jsonb
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  plan_requirements = EXCLUDED.plan_requirements;

-- ---------------------------------------------------------------------------
-- Wellness area mappings
-- ---------------------------------------------------------------------------

INSERT INTO knowledge.kb_wellness_area_mappings (area_slug, area_label, categories, sort_order)
VALUES
  ('digestive', 'Equilibrio digestivo', ARRAY['digestivo', 'intestinal', 'estomago'], 1),
  ('emotional', 'Bienestar emocional', ARRAY['emocional', 'nervioso', 'estres'], 2),
  ('energy', 'Energía y vitalidad', ARRAY['energetico', 'hormonal', 'fatiga'], 3),
  ('immune', 'Defensas naturales', ARRAY['inmunologico', 'resistencia'], 4),
  ('sleep', 'Descanso y recuperación', ARRAY['sueno', 'circadiano', 'descanso'], 5),
  ('musculoskeletal', 'Bienestar corporal', ARRAY['muscular', 'articular', 'postura'], 6)
ON CONFLICT (area_slug) DO UPDATE SET
  area_label = EXCLUDED.area_label,
  categories = EXCLUDED.categories,
  sort_order = EXCLUDED.sort_order;

-- ---------------------------------------------------------------------------
-- Doshas
-- ---------------------------------------------------------------------------

INSERT INTO knowledge.kb_doshas (slug, name, description, traits)
VALUES
  (
    'vata',
    'Vata',
    'Compuesto por éter y aire. Governa el movimiento, la creatividad y la comunicación.',
    '{"elements": ["ether", "air"], "qualities": ["ligero", "frío", "seco", "móvil"]}'::jsonb
  ),
  (
    'pitta',
    'Pitta',
    'Compuesto por fuego y agua. Governa la digestión, el metabolismo y la transformación.',
    '{"elements": ["fire", "water"], "qualities": ["caliente", "intenso", "penetrante"]}'::jsonb
  ),
  (
    'kapha',
    'Kapha',
    'Compuesto por agua y tierra. Governa la estructura, la estabilidad y la lubricación.',
    '{"elements": ["water", "earth"], "qualities": ["pesado", "lento", "estable", "oleoso"]}'::jsonb
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  traits = EXCLUDED.traits;

-- Dosha states
INSERT INTO knowledge.kb_dosha_states (dosha_id, state, description, imbalance_signs)
SELECT d.id, s.state, s.description, s.signs
FROM knowledge.kb_doshas d
CROSS JOIN (
  VALUES
    ('balanced'::public.dosha_state, 'Dosha en equilibrio', ARRAY[]::TEXT[]),
    ('aggravated'::public.dosha_state, 'Dosha aggravado — exceso de cualidades', ARRAY['inquietud', 'sequedad', 'irregularidad']),
    ('depleted'::public.dosha_state, 'Dosha depleted — deficiencia de energía', ARRAY['fatiga', 'frialdad', 'lentitud'])
) AS s(state, description, signs)
WHERE d.slug = 'vata'
ON CONFLICT (dosha_id, state) DO NOTHING;

INSERT INTO knowledge.kb_dosha_states (dosha_id, state, description, imbalance_signs)
SELECT d.id, s.state, s.description, s.signs
FROM knowledge.kb_doshas d
CROSS JOIN (
  VALUES
    ('balanced'::public.dosha_state, 'Dosha en equilibrio', ARRAY[]::TEXT[]),
    ('aggravated'::public.dosha_state, 'Dosha aggravado', ARRAY['irritabilidad', 'calor', 'inflamación']),
    ('depleted'::public.dosha_state, 'Dosha depleted', ARRAY['baja digestión', 'frialdad', 'apatía'])
) AS s(state, description, signs)
WHERE d.slug = 'pitta'
ON CONFLICT (dosha_id, state) DO NOTHING;

INSERT INTO knowledge.kb_dosha_states (dosha_id, state, description, imbalance_signs)
SELECT d.id, s.state, s.description, s.signs
FROM knowledge.kb_doshas d
CROSS JOIN (
  VALUES
    ('balanced'::public.dosha_state, 'Dosha en equilibrio', ARRAY[]::TEXT[]),
    ('aggravated'::public.dosha_state, 'Dosha aggravado', ARRAY['pesadez', 'retención', 'letargo']),
    ('depleted'::public.dosha_state, 'Dosha depleted', ARRAY['sequedad', 'debilidad', 'inseguridad'])
) AS s(state, description, signs)
WHERE d.slug = 'kapha'
ON CONFLICT (dosha_id, state) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Sample dosha questions (minimal set for MVP)
-- ---------------------------------------------------------------------------

INSERT INTO knowledge.kb_dosha_questions (question_text, order_index, options)
VALUES
  (
    '¿Cómo describirías tu complexión física?',
    1,
    '[
      {"value": "delgado", "label": "Delgado(a), difícil ganar peso", "dosha_weights": {"vata": 3, "pitta": 0, "kapha": 0}},
      {"value": "medio", "label": "Complexión media, musculoso(a)", "dosha_weights": {"vata": 0, "pitta": 3, "kapha": 0}},
      {"value": "robusto", "label": "Robusto(a), tendencia a ganar peso", "dosha_weights": {"vata": 0, "pitta": 0, "kapha": 3}}
    ]'::jsonb
  ),
  (
    '¿Cómo es tu digestión habitualmente?',
    2,
    '[
      {"value": "irregular", "label": "Irregular, con gases o estreñimiento", "dosha_weights": {"vata": 3, "pitta": 0, "kapha": 0}},
      {"value": "fuerte", "label": "Fuerte, con hambre frecuente", "dosha_weights": {"vata": 0, "pitta": 3, "kapha": 0}},
      {"value": "lenta", "label": "Lenta pero constante", "dosha_weights": {"vata": 0, "pitta": 0, "kapha": 3}}
    ]'::jsonb
  ),
  (
    '¿Cómo reaccionas al estrés?',
    3,
    '[
      {"value": "ansiedad", "label": "Ansiedad, preocupación, insomnio", "dosha_weights": {"vata": 3, "pitta": 1, "kapha": 0}},
      {"value": "irritabilidad", "label": "Irritabilidad, impaciencia", "dosha_weights": {"vata": 0, "pitta": 3, "kapha": 0}},
      {"value": "retraimiento", "label": "Retraimiento, apatía", "dosha_weights": {"vata": 0, "pitta": 0, "kapha": 3}}
    ]'::jsonb
  ),
  (
    '¿Cómo es tu patrón de sueño?',
    4,
    '[
      {"value": "ligero", "label": "Sueño ligero, me despierto fácilmente", "dosha_weights": {"vata": 3, "pitta": 1, "kapha": 0}},
      {"value": "moderado", "label": "Duermo bien pero necesito menos horas", "dosha_weights": {"vata": 0, "pitta": 3, "kapha": 0}},
      {"value": "profundo", "label": "Sueño profundo y largo", "dosha_weights": {"vata": 0, "pitta": 0, "kapha": 3}}
    ]'::jsonb
  ),
  (
    '¿Cómo describirías tu temperatura corporal habitual?',
    5,
    '[
      {"value": "frio", "label": "Manos y pies fríos, prefiero el calor", "dosha_weights": {"vata": 3, "pitta": 0, "kapha": 1}},
      {"value": "caliente", "label": "Calor corporal, sudo con facilidad", "dosha_weights": {"vata": 0, "pitta": 3, "kapha": 0}},
      {"value": "estable", "label": "Temperatura estable, tolero bien ambos", "dosha_weights": {"vata": 0, "pitta": 0, "kapha": 3}}
    ]'::jsonb
  )
ON CONFLICT DO NOTHING;

-- ---------------------------------------------------------------------------
-- Assign free subscription to existing users without one
-- ---------------------------------------------------------------------------

INSERT INTO public.user_subscriptions (user_id, plan_id, status)
SELECT p.id, sp.id, 'active'
FROM public.profiles p
CROSS JOIN public.subscription_plans sp
WHERE sp.slug = 'free'
  AND NOT EXISTS (
    SELECT 1 FROM public.user_subscriptions us WHERE us.user_id = p.id
  );


-- =============================================================================
-- FILE: 00014_security_therapist_split.sql
-- =============================================================================

-- =============================================================================
-- Psicorei: RLS policies — biomagnetic_therapist_extensions
-- =============================================================================

CREATE POLICY biomagnetic_therapist_ext_select ON public.biomagnetic_therapist_extensions
  FOR SELECT TO authenticated
  USING (public.is_admin_or_therapist());

CREATE POLICY biomagnetic_therapist_ext_admin_write ON public.biomagnetic_therapist_extensions
  FOR ALL TO authenticated
  USING (public.is_psicorei_admin())
  WITH CHECK (public.is_psicorei_admin());

GRANT SELECT ON public.biomagnetic_therapist_extensions TO authenticated;


-- =============================================================================
-- FILE: 00015_storage.sql
-- =============================================================================

-- =============================================================================
-- Psicorei: Storage bucket for Knowledge Importer PDFs
-- =============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'knowledge-imports',
  'knowledge-imports',
  false,
  52428800,
  ARRAY['application/pdf']
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 52428800,
  allowed_mime_types = ARRAY['application/pdf'];

-- RLS: only psicorei_admin can upload/read PDFs
CREATE POLICY knowledge_imports_admin_select ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'knowledge-imports'
    AND public.is_psicorei_admin()
  );

CREATE POLICY knowledge_imports_admin_insert ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'knowledge-imports'
    AND public.is_psicorei_admin()
  );

CREATE POLICY knowledge_imports_admin_update ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'knowledge-imports'
    AND public.is_psicorei_admin()
  );

CREATE POLICY knowledge_imports_admin_delete ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'knowledge-imports'
    AND public.is_psicorei_admin()
  );


-- =============================================================================
-- FILE: 00016_publish_batch.sql
-- =============================================================================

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


