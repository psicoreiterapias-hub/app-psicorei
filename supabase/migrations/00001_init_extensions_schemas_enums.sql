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
