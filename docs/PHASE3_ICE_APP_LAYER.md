# Fase 3 — ICE App Layer

**Estado:** Implementado (v1)  
**Depende de:** migraciones ICE `00026–00036` aplicadas en Supabase remoto

## Entregables

| Area                    | Ubicacion                                                                                                                                      |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| i18n (next-intl)        | `src/i18n/`, `messages/es.json`, `messages/en.json`                                                                                            |
| ICE services            | `src/lib/ice/`                                                                                                                                 |
| Rutas extendidas        | `src/config/routes.ts`                                                                                                                         |
| Consent gate middleware | `src/middleware.ts`                                                                                                                            |
| Onboarding 3 pasos      | `/onboarding`, `/onboarding/preferences`, `/onboarding/consent`                                                                                |
| Pantallas P0 paciente   | dashboard, evaluation hub, biomagnetic disclaimer, plan, settings/privacy                                                                      |
| DS nuevos               | `OnboardingShell`, `OnboardingStepper`, `CountrySelector`, `ConsentChecklist`, `LocaleFormatPreview`, `WellnessScoreRing`, `AreaAttentionList` |

## Flujo post-login

1. Usuario autenticado con `consent_status = pending` → `/onboarding`
2. Paso 1: pais + idioma → actualiza `profiles.country_code`, `preferred_locale`
3. Paso 2: timezone, moneda, unidades
4. Paso 3: consentimientos → `compliance.user_consents` + `consent_status = complete`
5. Redirect → `/app/dashboard`

Si las migraciones ICE no estan aplicadas, el middleware omite el gate (columna ausente) y el catalogo usa datos fallback en `src/lib/ice/fallback-data.ts`.

## Aplicar migraciones

```bash
npx supabase db push
```

O ejecutar `00026`–`00036` en el SQL Editor del proyecto Supabase.

## Pendiente (Fase 4+)

- Migrar `/evaluacion` → `/app/evaluation/biomagnetic` (Fase 5)
- Solicitudes de privacidad (export/delete) con `compliance.privacy_requests`
- Admin `/admin/compliance`
- Storybook stories para componentes ICE nuevos
