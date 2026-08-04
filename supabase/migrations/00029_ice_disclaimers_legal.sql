-- =============================================================================
-- ICE: Disclaimers (immutable core + regional supplements) & legal documents
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Immutable wellness disclaimer core — insert-only versioning
-- Body cannot be edited after publish; new version = new row
-- ---------------------------------------------------------------------------

CREATE TABLE compliance.disclaimer_core_versions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  version         INT NOT NULL,
  locale_code     TEXT NOT NULL REFERENCES compliance.locales(code),
  body_markdown   TEXT NOT NULL,
  body_checksum   TEXT NOT NULL,
  effective_from  TIMESTAMPTZ NOT NULL DEFAULT now(),
  is_active       BOOLEAN NOT NULL DEFAULT true,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (version, locale_code)
);

CREATE UNIQUE INDEX idx_disclaimer_core_active_locale
  ON compliance.disclaimer_core_versions (locale_code)
  WHERE is_active = true;

COMMENT ON TABLE compliance.disclaimer_core_versions IS
  'Mandatory wellness disclaimer core — NOT medical advice; immutable after insert';
COMMENT ON COLUMN compliance.disclaimer_core_versions.body_checksum IS
  'SHA-256 hex of body_markdown for audit integrity';

CREATE OR REPLACE FUNCTION compliance.prevent_disclaimer_core_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'disclaimer_core_versions is append-only; create a new version instead';
END;
$$;

CREATE TRIGGER disclaimer_core_no_update
  BEFORE UPDATE ON compliance.disclaimer_core_versions
  FOR EACH ROW
  EXECUTE FUNCTION compliance.prevent_disclaimer_core_mutation();

CREATE TRIGGER disclaimer_core_no_delete
  BEFORE DELETE ON compliance.disclaimer_core_versions
  FOR EACH ROW
  EXECUTE FUNCTION compliance.prevent_disclaimer_core_mutation();

-- ---------------------------------------------------------------------------
-- Country/locale supplements — admin-configurable additions
-- ---------------------------------------------------------------------------

CREATE TABLE compliance.disclaimer_regional_supplements (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  core_version_id     UUID NOT NULL REFERENCES compliance.disclaimer_core_versions(id),
  slug                compliance.disclaimer_slug NOT NULL,
  country_code        CHAR(2) REFERENCES compliance.countries(code) ON DELETE CASCADE,
  locale_code         TEXT NOT NULL REFERENCES compliance.locales(code),
  supplement_markdown TEXT NOT NULL,
  display_mode        compliance.disclaimer_display_mode NOT NULL DEFAULT 'inline',
  sort_order          INT NOT NULL DEFAULT 0,
  version             INT NOT NULL DEFAULT 1,
  is_active           BOOLEAN NOT NULL DEFAULT true,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE NULLS NOT DISTINCT (slug, country_code, locale_code, version)
);

CREATE INDEX idx_disclaimer_supplements_lookup
  ON compliance.disclaimer_regional_supplements (slug, country_code, locale_code)
  WHERE is_active = true;

CREATE TRIGGER disclaimer_supplements_set_updated_at
  BEFORE UPDATE ON compliance.disclaimer_regional_supplements
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE compliance.disclaimer_regional_supplements IS
  'Optional country-specific legal additions appended to immutable core';

-- ---------------------------------------------------------------------------
-- Versioned legal documents (T&C, privacy, etc.)
-- ---------------------------------------------------------------------------

CREATE TABLE compliance.legal_documents (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_type     compliance.document_type NOT NULL,
  country_code      CHAR(2) REFERENCES compliance.countries(code) ON DELETE CASCADE,
  locale_code       TEXT NOT NULL REFERENCES compliance.locales(code),
  version_label     TEXT NOT NULL,
  title             TEXT NOT NULL,
  body_markdown     TEXT NOT NULL,
  summary           TEXT,
  effective_from    TIMESTAMPTZ NOT NULL DEFAULT now(),
  status            compliance.document_status NOT NULL DEFAULT 'draft',
  requires_reaccept BOOLEAN NOT NULL DEFAULT false,
  published_at      TIMESTAMPTZ,
  published_by      UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE NULLS NOT DISTINCT (document_type, country_code, locale_code, version_label)
);

CREATE INDEX idx_legal_documents_published
  ON compliance.legal_documents (document_type, country_code, locale_code, status)
  WHERE status = 'published';

CREATE TRIGGER legal_documents_set_updated_at
  BEFORE UPDATE ON compliance.legal_documents
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE compliance.legal_documents IS
  'Terms, privacy, data processing — country NULL = global fallback';

-- ---------------------------------------------------------------------------
-- Helper: assemble full disclaimer text (core + supplements)
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION compliance.resolve_disclaimer_text(
  p_slug compliance.disclaimer_slug,
  p_country_code CHAR(2),
  p_locale_code TEXT
)
RETURNS TABLE (
  core_version INT,
  core_body TEXT,
  supplement_body TEXT,
  full_body TEXT,
  display_mode compliance.disclaimer_display_mode
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = compliance, public
AS $$
DECLARE
  v_core RECORD;
  v_sup RECORD;
BEGIN
  SELECT dc.version, dc.body_markdown
  INTO v_core
  FROM compliance.disclaimer_core_versions dc
  WHERE dc.locale_code = p_locale_code
    AND dc.is_active = true
  ORDER BY dc.version DESC
  LIMIT 1;

  IF v_core IS NULL THEN
    SELECT dc.version, dc.body_markdown
    INTO v_core
    FROM compliance.disclaimer_core_versions dc
    WHERE dc.locale_code = split_part(p_locale_code, '-', 1)
      AND dc.is_active = true
    ORDER BY dc.version DESC
    LIMIT 1;
  END IF;

  SELECT drs.supplement_markdown, drs.display_mode
  INTO v_sup
  FROM compliance.disclaimer_regional_supplements drs
  WHERE drs.slug = p_slug
    AND drs.locale_code = p_locale_code
    AND drs.is_active = true
    AND (drs.country_code = p_country_code OR drs.country_code IS NULL)
  ORDER BY
    CASE WHEN drs.country_code = p_country_code THEN 0 ELSE 1 END,
    drs.version DESC
  LIMIT 1;

  core_version := v_core.version;
  core_body := COALESCE(v_core.body_markdown, '');
  supplement_body := COALESCE(v_sup.supplement_markdown, '');
  full_body := trim(both E'\n' FROM core_body || E'\n\n' || supplement_body);
  display_mode := COALESCE(v_sup.display_mode, 'inline'::compliance.disclaimer_display_mode);
  RETURN NEXT;
END;
$$;

GRANT EXECUTE ON FUNCTION compliance.resolve_disclaimer_text TO authenticated, service_role;
