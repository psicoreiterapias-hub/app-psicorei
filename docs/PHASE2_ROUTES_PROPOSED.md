# Fase 2 — Rutas propuestas (solo diseño)

Extensiones al mapa en `src/config/routes.ts` — **implementar en Fase 3** tras aprobación UX.

```typescript
/** @design-only — not implemented until Phase 3 */

export const ONBOARDING_ROUTES = {
  root: "/onboarding",
  consent: "/onboarding/consent",
} as const;

export const PATIENT_ROUTES_V2 = {
  ...PATIENT_ROUTES,
  plan: "/app/plan",
  evaluationHub: "/app/evaluation",
  evaluationBiomagnetic: "/app/evaluation/biomagnetic",
  evaluationDosha: "/app/evaluation/dosha",
  resultDetail: (id: string) => `/app/results/${id}` as const,
  settingsPrivacy: "/app/settings/privacy",
} as const;

export const THERAPIST_ROUTES_V2 = {
  ...THERAPIST_ROUTES,
  schedule: "/therapist/schedule",
  profile: "/therapist/profile",
  evaluationDetail: (id: string) => `/therapist/evaluations/${id}` as const,
} as const;

export const ADMIN_ROUTES = {
  root: "/admin",
  knowledge: "/admin/knowledge",
  compliance: "/admin/compliance",
  therapists: "/admin/therapists",
  users: "/admin/users",
} as const;
```

## Middleware (diseño)

| Prefijo        | Gate                               |
| -------------- | ---------------------------------- |
| `/onboarding`  | Auth required · consent pending OK |
| `/app/*`       | Auth + `consent_status = complete` |
| `/therapist/*` | Auth + role therapist              |
| `/admin/*`     | Auth + role psicorei_admin         |

## Deprecación

| Legacy          | Reemplazo                     | Cuándo |
| --------------- | ----------------------------- | ------ |
| `/evaluacion/*` | `/app/evaluation/biomagnetic` | Fase 5 |
