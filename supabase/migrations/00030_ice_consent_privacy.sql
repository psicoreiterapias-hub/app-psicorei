-- =============================================================================
-- ICE: Consent ledger, privacy rights, country operational config
-- =============================================================================

CREATE TABLE compliance.country_configs (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code          CHAR(2) NOT NULL REFERENCES compliance.countries(code) ON DELETE CASCADE,
  version               INT NOT NULL,
  status                compliance.config_status NOT NULL DEFAULT 'draft',
  payment_config        JSONB NOT NULL DEFAULT '{}'::jsonb,
  scheduling_config     JSONB NOT NULL DEFAULT '{}'::jsonb,
  consent_requirements  JSONB NOT NULL DEFAULT '[]'::jsonb,
  privacy_config        JSONB NOT NULL DEFAULT '{}'::jsonb,
  data_region           TEXT,
  published_at          TIMESTAMPTZ,
  published_by          UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (country_code, version)
);

CREATE UNIQUE INDEX idx_country_configs_one_published
  ON compliance.country_configs (country_code)
  WHERE status = 'published';

CREATE TRIGGER country_configs_set_updated_at
  BEFORE UPDATE ON compliance.country_configs
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

COMMENT ON COLUMN compliance.country_configs.consent_requirements IS
  'JSON array of compliance.consent_type values required for this country';

-- ---------------------------------------------------------------------------

CREATE TABLE compliance.user_consents (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  consent_type      compliance.consent_type NOT NULL,
  action            compliance.consent_action NOT NULL,
  document_id       UUID REFERENCES compliance.legal_documents(id) ON DELETE SET NULL,
  document_version  TEXT,
  country_code      CHAR(2) NOT NULL REFERENCES compliance.countries(code),
  locale_code       TEXT NOT NULL,
  source            compliance.consent_source NOT NULL DEFAULT 'registration',
  ip_hash           TEXT,
  user_agent        TEXT,
  recorded_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_user_consents_user ON compliance.user_consents (user_id, recorded_at DESC);
CREATE INDEX idx_user_consents_type ON compliance.user_consents (user_id, consent_type, recorded_at DESC);

COMMENT ON TABLE compliance.user_consents IS
  'Append-only consent ledger — grant and revoke events';

-- ---------------------------------------------------------------------------

CREATE TABLE compliance.privacy_requests (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  request_type  compliance.privacy_request_type NOT NULL,
  status        compliance.privacy_request_status NOT NULL DEFAULT 'pending',
  requested_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at  TIMESTAMPTZ,
  artifact_path TEXT,
  artifact_expires_at TIMESTAMPTZ,
  metadata      JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_privacy_requests_user ON compliance.privacy_requests (user_id, requested_at DESC);
CREATE INDEX idx_privacy_requests_status ON compliance.privacy_requests (status) WHERE status IN ('pending', 'processing');

CREATE TRIGGER privacy_requests_set_updated_at
  BEFORE UPDATE ON compliance.privacy_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------

CREATE TABLE compliance.account_deletions (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  scheduled_for TIMESTAMPTZ NOT NULL,
  cancelled_at  TIMESTAMPTZ,
  executed_at   TIMESTAMPTZ,
  reason        TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_account_deletions_scheduled
  ON compliance.account_deletions (scheduled_for)
  WHERE executed_at IS NULL AND cancelled_at IS NULL;

-- ---------------------------------------------------------------------------
-- Subscription prices by country/currency (extends billing)
-- ---------------------------------------------------------------------------

CREATE TABLE compliance.plan_prices (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id         UUID NOT NULL REFERENCES public.subscription_plans(id) ON DELETE CASCADE,
  country_code    CHAR(2) REFERENCES compliance.countries(code) ON DELETE CASCADE,
  currency_code   CHAR(3) NOT NULL REFERENCES compliance.currencies(code),
  amount_cents    BIGINT NOT NULL CHECK (amount_cents >= 0),
  stripe_price_id TEXT,
  is_active       BOOLEAN NOT NULL DEFAULT true,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE NULLS NOT DISTINCT (plan_id, country_code, currency_code)
);

CREATE TRIGGER plan_prices_set_updated_at
  BEFORE UPDATE ON compliance.plan_prices
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();
