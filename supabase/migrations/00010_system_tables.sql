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
