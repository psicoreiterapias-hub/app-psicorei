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
