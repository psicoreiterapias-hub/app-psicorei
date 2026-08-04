# Fase 4 — UI Pantallas P0

**Estado:** Implementado (v1)

## Entregables

### Componentes DS (P0)

| ID  | Componente                                                                                         | Ubicación                            |
| --- | -------------------------------------------------------------------------------------------------- | ------------------------------------ |
| P01 | ConsentGate                                                                                        | `molecules/consent-gate`             |
| P03 | EvaluationHub                                                                                      | `organisms/evaluation-hub`           |
| P04 | WellnessScoreRing                                                                                  | `organisms/wellness-score-ring`      |
| P05 | AreaAttentionList                                                                                  | `organisms/area-attention-list`      |
| P06 | PlanRecommendationCard                                                                             | `molecules/plan-recommendation-card` |
| P07 | PrivacyActionRow                                                                                   | `molecules/privacy-action-row`       |
| P11 | LegalDocumentViewer                                                                                | `molecules/legal-document-viewer`    |
| —   | EvaluationCard, NavActionCard, SettingsRow, EvaluationTimeline, DisclaimerBanner, FeatureFlagBadge | molecules/organisms                  |

### Pantallas

| Spec               | Ruta                                     | Estado                             |
| ------------------ | ---------------------------------------- | ---------------------------------- |
| S01 Landing        | `/`                                      | Hero + features + disclaimer       |
| S02 Registro       | `/register`                              | Formulario Supabase auth           |
| S03 Onboarding     | `/onboarding/*`                          | LegalDocumentViewer integrado      |
| S04 Dashboard      | `/app/dashboard`                         | Empty + populated con datos reales |
| S05 Hub eval       | `/app/evaluation`                        | EvaluationHub                      |
| S06 Bio disclaimer | `/app/evaluation/biomagnetic`            | Pre-wizard (wizard = Fase 5)       |
| S08 Resultados     | `/app/results`, `/app/results/[id]`      | Lista + detalle wellness           |
| S09 Mi Plan        | `/app/plan`                              | Recomendaciones desde DB           |
| S10 Historial      | `/app/history`                           | Timeline + filtros Chip            |
| S11 Settings       | `/app/settings`, `/app/settings/privacy` | Hub + PrivacyActionRow             |

### Datos

- `src/lib/patient/wellness-data.ts` — snapshot desde `biomagnetic_evaluations` + `biomagnetic_results`

### i18n

- Claves ampliadas en `messages/es.json` y `messages/en.json` (landing, auth, history, results, settings)

## Storybook

Stories para componentes P0 en `src/design-system/components/**/**/*.stories.tsx`

## Pendiente (Fase 5)

- ~~Wizard biomagnético completo en AppShell~~ → ver `PHASE5_WIZARD_MIGRATION.md`
- ~~Migración `/evaluacion` → `/app/evaluation/biomagnetic`~~
- Privacy requests funcionales (`compliance.privacy_requests`)
