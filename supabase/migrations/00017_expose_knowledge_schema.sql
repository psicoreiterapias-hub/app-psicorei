-- =============================================================================
-- Psicorei: Expose knowledge + admin schemas to PostgREST API
-- Required for supabase-js .schema('knowledge') — fixes "Invalid schema: knowledge"
-- =============================================================================

GRANT USAGE ON SCHEMA knowledge TO postgres, anon, authenticated, service_role;
GRANT USAGE ON SCHEMA admin TO postgres, anon, authenticated, service_role;

GRANT ALL ON ALL TABLES IN SCHEMA knowledge TO postgres, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA admin TO postgres, service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA knowledge TO authenticated;
GRANT SELECT, INSERT ON ALL TABLES IN SCHEMA admin TO authenticated;

GRANT ALL ON ALL ROUTINES IN SCHEMA knowledge TO postgres, authenticated, service_role;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA knowledge TO authenticated, service_role;

GRANT ALL ON ALL SEQUENCES IN SCHEMA knowledge TO postgres, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA admin TO postgres, authenticated, service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA knowledge
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO authenticated;

ALTER DEFAULT PRIVILEGES IN SCHEMA admin
  GRANT SELECT, INSERT ON TABLES TO authenticated;

-- Tell PostgREST to expose custom schemas (Supabase hosted)
ALTER ROLE authenticator SET pgrst.db_schemas TO 'public, storage, graphql_public, knowledge, admin';
NOTIFY pgrst, 'reload config';

COMMENT ON SCHEMA knowledge IS 'Exposed to PostgREST for Knowledge Importer API';
