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
