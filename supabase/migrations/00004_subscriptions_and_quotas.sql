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
