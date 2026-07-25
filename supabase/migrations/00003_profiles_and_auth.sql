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

