# Psicorei — Backend (Supabase)

Base de datos PostgreSQL para Psicorei: motores biomagnético y ayurvédico, auth, roles, RLS y suscripciones.

## Estructura

```
supabase/
├── config.toml              # Config local Supabase CLI
├── migrations/
│   ├── 00001_init_extensions_schemas_enums.sql
│   ├── 00002_helper_functions.sql
│   ├── 00003_profiles_and_auth.sql
│   ├── 00004_subscriptions_and_quotas.sql
│   ├── 00005_knowledge_import.sql
│   ├── 00006_knowledge_biomagnetic.sql
│   ├── 00007_knowledge_ayurveda.sql
│   ├── 00008_biomagnetic_evaluations.sql
│   ├── 00009_ayurveda_evaluations.sql
│   ├── 00010_system_tables.sql
│   ├── 00011_views.sql
│   ├── 00012_row_level_security.sql
│   ├── 00013_seed_data.sql
│   ├── 00014_security_therapist_split.sql
│   ├── 00014_security_therapist_split.sql
│   ├── 00025_questionnaire_plain_language.sql
│   ├── 00026_ice_schema_enums.sql          # ICE: Internationalization & Compliance
│   ├── 00027_ice_geography.sql
│   ├── 00028_ice_locale_regional_formats.sql
│   ├── 00029_ice_disclaimers_legal.sql
│   ├── 00030_ice_consent_privacy.sql
│   ├── 00031_ice_country_config_features.sql
│   ├── 00032_ice_therapists.sql
│   ├── 00033_ice_profiles_extension.sql
│   ├── 00034_ice_evaluation_engine_versions.sql
│   ├── 00035_ice_rls.sql
│   └── 00036_ice_seed.sql
└── seed.sql                 # Referencia (datos en 00013)
```

## Schemas

| Schema       | Contenido                                                 |
| ------------ | --------------------------------------------------------- |
| `public`     | Perfiles, evaluaciones, suscripciones, resultados usuario |
| `compliance` | ICE: geografía, i18n, legal, consent, features, rollout   |
| `knowledge`  | Base de conocimiento biomagnética y ayurvédica            |
| `admin`      | Audit logs                                                |

## Roles (RBAC)

| Rol              | Descripción                                        |
| ---------------- | -------------------------------------------------- |
| `user`           | Usuario final — evaluaciones, resultados filtrados |
| `therapist`      | Ve evaluaciones técnicas y pares biomagnéticos     |
| `psicorei_admin` | Gestión KB, importaciones, usuarios, audit         |

## Cómo aplicar las migraciones

### Opción A — Supabase Dashboard (recomendado si no tienes CLI)

1. Crea un proyecto en [supabase.com](https://supabase.com)
2. Ve a **SQL Editor → New query**
3. Ejecuta cada archivo de `migrations/` **en orden numérico** (00001 → 00015)
4. Verifica en **Table Editor** que existen las tablas

### Opción B — Supabase CLI

```powershell
# Instalar CLI (Windows)
scoop install supabase
# o: npm install -g supabase

# En la raíz del proyecto
cd C:\Users\kathe\Documents\psicorei

# Vincular proyecto remoto
supabase login
supabase link --project-ref TU_PROJECT_REF

# Aplicar migraciones
supabase db push
```

### Opción C — Script PowerShell

```powershell
.\scripts\apply-migrations.ps1 -ProjectRef TU_PROJECT_REF
```

## Variables de entorno

Copia `.env.example` a `.env.local` cuando construyas la app:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

## Crear el primer administrador

Tras registrar tu usuario en Auth:

```sql
-- Reemplaza con tu UUID de auth.users
INSERT INTO public.user_roles (user_id, role, granted_by)
VALUES (
  'TU-USER-UUID-AQUI',
  'psicorei_admin',
  'TU-USER-UUID-AQUI'
);
```

Obtén tu UUID en **Authentication → Users** en el dashboard.

## Seguridad — datos separados por rol

| Dato                                   | Usuario    | Terapeuta  | Admin      |
| -------------------------------------- | ---------- | ---------- | ---------- |
| `biomagnetic_results_user` (view)      | ✅ propios | ✅         | ✅         |
| `biomagnetic_results_therapist` (view) | ❌         | ✅         | ✅         |
| `biomagnetic_therapist_extensions`     | ❌         | ✅         | ✅ escribe |
| `knowledge.kb_biomagnetic_pairs`       | ❌         | ✅ lectura | ✅         |

## Auth automático al registrarse

El trigger `on_auth_user_created` crea automáticamente:

- Fila en `profiles`
- Rol `user` en `user_roles`
- Suscripción al plan `free`

## Tablas principales

### Core

- `profiles`, `user_roles`
- `subscription_plans`, `user_subscriptions`, `usage_quotas`
- `feature_flags`, `user_feature_overrides`

### Knowledge — Biomagnetismo

- `knowledge.kb_import_batches`
- `knowledge.kb_symptoms`
- `knowledge.kb_wellness_patterns`
- `knowledge.kb_symptom_pattern_links`
- `knowledge.kb_biomagnetic_pairs`
- `knowledge.kb_user_recommendations`

### Knowledge — Ayurveda

- `knowledge.kb_doshas`, `kb_dosha_questions`, `kb_dosha_states`
- `knowledge.kb_ayurveda_foods`, `kb_ayurveda_habits`
- `knowledge.kb_ayurveda_recommendation_rules`

### Evaluaciones

- `biomagnetic_questionnaires`, `biomagnetic_questions`
- `biomagnetic_evaluations`, `biomagnetic_responses`, `biomagnetic_results`
- `biomagnetic_therapist_extensions`
- `ayurveda_evaluations`, `ayurveda_responses`, `ayurveda_results`

### Sistema

- `weekly_messages`, `user_wellness_timeline`
- `admin.audit_logs`

## Funciones útiles

| Función                                    | Uso                          |
| ------------------------------------------ | ---------------------------- |
| `public.is_admin_or_therapist()`           | RLS helper                   |
| `public.is_psicorei_admin()`               | RLS helper                   |
| `public.consume_quota(...)`                | Consumir cuota de evaluación |
| `admin.log_audit(...)`                     | Registrar acción admin       |
| `public.assign_default_subscription(uuid)` | Asignar plan free            |

## Storage

Bucket privado `knowledge-imports` para PDFs del Knowledge Importer (solo admin).

## Disclaimer

Esta base de datos almacena patrones de bienestar orientativos. No constituye un sistema de diagnóstico médico.
