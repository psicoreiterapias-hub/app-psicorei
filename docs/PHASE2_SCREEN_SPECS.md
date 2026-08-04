# Fase 2 — Especificaciones de pantalla (prototipo)

**Companion:** `[PHASE2_PRODUCT_DESIGN.md](./PHASE2_PRODUCT_DESIGN.md)`  
**Formato:** Wireframe ASCII · Mobile-first · Componentes DS · Keys i18n  
**Estado:** Propuesta para aprobación

---

## Convenciones

```
[ ComponentName ]     → Organism / template DS
{ t('key') }          → string i18n — nunca hardcoded
───                   → separador sección
▓▓▓                   → área interactiva / CTA primary
░░░                   → skeleton loading
```

**Audiencia tokens:** `patient` salvo Terapeuta (`therapist`) y Admin (`system`).

---

## S01 — Landing `/`

### Mobile (375px)

```
┌─────────────────────────────┐
│ [Logo]          [Login link]│
├─────────────────────────────┤
│                             │
│  {marketing.hero.title}     │
│  {marketing.hero.subtitle}  │
│                             │
│  [Illustration: bienestar]  │
│                             │
│  ▓▓▓ Empezar gratis ▓▓▓     │
│  [ Ya tengo cuenta ]        │
│                             │
│  ✓ Evaluación orientativa   │
│  ✓ Plan personalizado       │
│  ✓ Privacidad by design     │
│                             │
├─────────────────────────────┤
│ {compliance.disclaimer.footer}│
│ T&C · Privacidad            │
└─────────────────────────────┘
```

### Desktop (1280px)

- Hero 2 columnas: copy izquierda · ilustración derecha
- Max-width 1120px · CTA duplicado en nav sticky

### Componentes

| Zona     | Componentes                                      |
| -------- | ------------------------------------------------ |
| Nav      | `Container`, `Button` ghost, `Link`              |
| Hero     | `Text` display, `Text` body, `Button` primary xl |
| Features | `Stack`, `Icon`, `Text`                          |
| Footer   | `LegalDocumentViewer` compact, `Link`            |

### Estados

| Estado        | UI                                  |
| ------------- | ----------------------------------- |
| Loading       | Skeleton hero text 3 lines          |
| Error offline | `GlobalStateBanner` variant offline |
| Success       | —                                   |

### i18n keys (mínimo)

`marketing.hero.title` · `marketing.hero.subtitle` · `marketing.cta.start` · `compliance.disclaimer.footer`

---

## S02 — Registro `/register`

### Mobile

```
┌─────────────────────────────┐
│ ←  {auth.register.title}    │
├─────────────────────────────┤
│ {auth.register.subtitle}    │
│                             │
│ [FormField: email]          │
│ [PasswordInput]             │
│ [PasswordInput confirm]     │
│                             │
│ ☐ {auth.accept_terms_prefix}│
│   [T&C] [Privacidad]        │
│   (links open sheet)          │
│                             │
│ ▓▓▓ Crear cuenta ▓▓▓        │
│                             │
│ ─── o ───                   │
│ [ Continuar con Google ]    │
│                             │
│ ¿Ya tienes cuenta? Login    │
└─────────────────────────────┘
```

**Nota:** Checkbox legal en registro es **preview** — consentimiento formal en onboarding paso 3 post-auth.

### Componentes

`AuthShell` · `FormField` · `PasswordInput` · `Button` · `LegalDocumentViewer` sheet

### Estados

| Estado  | UI                                                   |
| ------- | ---------------------------------------------------- |
| Loading | Button loading                                       |
| Error   | Inline field errors + `GlobalStateBanner` auth error |
| Success | Redirect → `/onboarding`                             |

---

## S03 — Onboarding internacional `/onboarding`

### Paso 1 — País e idioma

```
┌─────────────────────────────┐
│ [OnboardingStepper 1/3]     │
├─────────────────────────────┤
│ {onboarding.country.title}  │
│ {onboarding.country.hint}   │
│                             │
│ [CountrySelector ▼]         │
│  🇲🇽 México                  │
│                             │
│ [Select: idioma]            │
│  Español (México)           │
│                             │
│ [InfoCard: detected locale] │
│                             │
│         [ Continuar → ]     │
└─────────────────────────────┘
```

### Paso 2 — Preferencias regionales

```
┌─────────────────────────────┐
│ [OnboardingStepper 2/3]     │
├─────────────────────────────┤
│ {onboarding.regional.title} │
│                             │
│ [Select: timezone]          │
│ [Select: moneda]            │
│ [RadioGroup: unidades]      │
│   ○ Métrico  ○ Imperial     │
│                             │
│ ┌ LocaleFormatPreview ────┐ │
│ │ Fecha: 26/07/2026       │ │
│ │ Hora:  14:30            │ │
│ │ Moneda: $ MXN 299       │ │
│ └─────────────────────────┘ │
│                             │
│ [ ← Atrás ]  [ Continuar ]  │
└─────────────────────────────┘
```

### Paso 3 — Consentimientos

```
┌─────────────────────────────┐
│ [OnboardingStepper 3/3]     │
├─────────────────────────────┤
│ {onboarding.consent.title}  │
│                             │
│ ┌ LegalDocumentViewer ────┐ │
│ │ {terms scroll area}     │ │
│ └─────────────────────────┘ │
│ ☑ T&C (required)            │
│ ☑ Privacidad (required)     │
│ ☑ Tratamiento datos (req)   │
│ ☐ Comunicaciones (optional) │
│ ☐ Analytics (optional)      │
│                             │
│ {compliance.disclaimer.core}│
│ (immutable text, read-only) │
│                             │
│ ▓▓▓ Aceptar y continuar ▓▓▓ │
└─────────────────────────────┘
```

### Componentes

`OnboardingShell` · `OnboardingStepper` · `CountrySelector` · `Select` · `LocaleFormatPreview` · `ConsentChecklist` · `LegalDocumentViewer`

### Estados

| Estado  | UI                                         |
| ------- | ------------------------------------------ |
| Loading | Skeleton form · saving overlay on continue |
| Error   | Banner "No pudimos guardar" + retry        |
| Success | Navigate `/app/dashboard`                  |
| Blocked | Continue disabled until required checks    |

---

## S04 — Dashboard Mi Bienestar `/app/dashboard`

### Mobile

```
┌─────────────────────────────┐
│ [TopBar: Hola, {name} 👤]   │
├─────────────────────────────┤
│ [GlobalStateBanner dismiss] │
│ {disclaimer.dashboard}      │
├─────────────────────────────┤
│ ┌ WellnessScoreRing ──────┐ │
│ │      72%                │ │
│ │  {patient.wellness.score}│ │
│ │  Última eval: hace 3d   │ │
│ └─────────────────────────┘ │
│                             │
│ ┌ Próxima acción ─────────┐ │
│ │ Completa tu evaluación  │ │
│ │ [ Ir a evaluación → ]   │ │
│ └─────────────────────────┘ │
│                             │
│ ┌ AreaAttentionList ──────┐ │
│ │ • Digestión      ●●○    │ │
│ │ • Energía        ●●●    │ │
│ │ • Descanso       ●○○    │ │
│ └─────────────────────────┘ │
│                             │
│ [ Card: Mi Plan → ]         │
│ [ Card: Dosha → ]  🔒?      │
├─────────────────────────────┤
│ [BottomNav: Inicio active]  │
└─────────────────────────────┘
```

### Desktop

- Grid 2×2 cards bajo score ring
- Disclaimer banner full-width
- Sin bottom nav — **sidebar icon rail opcional** (v1.1 post-MVP) o mantener bottom nav centrado

### Empty (primera visita)

```
┌ EmptyState ─────────────────┐
│  [icon: leaf]               │
│  {dashboard.empty.title}    │
│  {dashboard.empty.body}     │
│  [ Empezar evaluación ]     │
└─────────────────────────────┘
```

### Componentes

`PatientAppShell` ✅ · `TopBar` ✅ · `WellnessScoreRing` · `AreaAttentionList` · `EmptyState` ✅ · `BottomNavigation` ✅

---

## S05 — Hub Evaluación `/app/evaluation`

```
┌─────────────────────────────┐
│ ←  {patient.evaluation.hub} │
├─────────────────────────────┤
│ ┌ Card Biomagnética ────────┐
│ │ [icon] Bienestar integral │
│ │ ~15 min · 12 secciones    │
│ │ ▓▓▓ Iniciar ▓▓▓           │
│ └───────────────────────────┘ │
│                             │
│ ┌ Card Dosha ───────────────┐
│ │ [icon] Constitución       │
│ │ ~8 min                    │
│ │ [ Iniciar ] / Próximamente│
│ └───────────────────────────┘ │
│                             │
│ {disclaimer.evaluation_hub} │
├─────────────────────────────┤
│ [BottomNav: Eval active]    │
└─────────────────────────────┘
```

**Feature off:** Dosha card → `EmptyState` variant `feature_unavailable` + `FeatureFlagBadge` admin-only

---

## S06 — Wizard Biomagnético `/app/evaluation/biomagnetic`

### Pantalla intermedia — Disclaimer

```
┌─────────────────────────────┐
│ [WizardProgress 0/N]        │
├─────────────────────────────┤
│ [Modal inline / full]       │
│ {disclaimer.evaluation_start}│
│ core + regional supplement  │
│                             │
│ ▓▓▓ Entiendo, continuar ▓▓▓ │
└─────────────────────────────┘
```

### Pregunta (mobile)

```
┌─────────────────────────────┐
│ [WizardProgress 4/12]       │
│ Digestión                   │
├─────────────────────────────┤
│ {question.plain_language}   │
│                             │
│ [ChipGroup / boolean]       │
│  [ Sí ]  [ No ]             │
│                             │
│ {followup if yes}           │
│ [Select: frecuencia]        │
├─────────────────────────────┤
│ [WizardFooter]              │
│ ← Anterior    Continuar →   │
│ Guardado ✓                  │
└─────────────────────────────┘
```

### Category gate (entre secciones)

```
┌─────────────────────────────┐
│ [CategoryGate]              │
│ ¿Has experimentado cambios  │
│ en tu energía recientemente?│
│  [ Sí, continuar ]          │
│  [ No, saltar sección ]     │
└─────────────────────────────┘
```

### Componentes

`WizardShell` · `WizardProgress` · `WizardFooter` · `CategoryGate` · `QuestionInput` · `ChipGroup` · `Select`

### Estados

| Estado     | UI                                         |
| ---------- | ------------------------------------------ |
| Loading    | `LoadingOverlay` between sections          |
| Error save | Banner + "Guardado localmente"             |
| Exit       | Dialog confirm "¿Salir? Progreso guardado" |

---

## S07 — Wizard Dosha `/app/evaluation/dosha`

```
┌─────────────────────────────┐
│ [WizardProgress 2/8]        │
│ {dosha.section.mind}        │
├─────────────────────────────┤
│ {dosha.question.text}       │
│                             │
│ [RadioGroup options]        │
│  ○ Opción A                 │
│  ○ Opción B                 │
│  ○ Opción C                 │
│                             │
│ [DoshaBalancePreview mini]  │
│  Vata · Pitta · Kapha bars  │
├─────────────────────────────┤
│ [WizardFooter]              │
└─────────────────────────────┘
```

**Paleta dosha:** `secondary-500` acento — nunca rojo clínico

---

## S08 — Resultados `/app/results/[id]`

```
┌─────────────────────────────┐
│ ←  {patient.results.title}  │
├─────────────────────────────┤
│ {disclaimer.results_summary}│
│                             │
│ ┌ WellnessScoreRing ──────┐ │
│ │       68%               │ │
│ │ {patient.results.score} │ │
│ └─────────────────────────┘ │
│                             │
│ ┌ AreaAttentionList ──────┐ │
│ │ Secciones con señales   │ │
│ └─────────────────────────┘ │
│                             │
│ [InfoCard: profesional?]    │
│ {results.suggest_wellness_  │
│  practitioner}              │
│                             │
│ ▓▓▓ Ver Mi Plan ▓▓▓         │
│ [ Guardar PDF ] (premium)   │
│                             │
│ {engine.version.tooltip}    │
│ KB · QE · IE versions       │
└─────────────────────────────┘
```

**Sin:** pares biomagnéticos, diagnósticos, nombres de enfermedades

---

## S09 — Mi Plan `/app/plan`

```
┌─────────────────────────────┐
│ ←  {patient.plan.title}     │
├─────────────────────────────┤
│ {patient.plan.intro}        │
│                             │
│ ┌ PlanRecommendationCard ─┐ │
│ │ 💧 Hidratación matinal   │ │
│ │ {rec.body}               │ │
│ │ {disclaimer.inline}      │ │
│ └──────────────────────────┘ │
│ ┌ PlanRecommendationCard ─┐ │
│ │ 🧘 Rutina de descanso    │ │
│ └──────────────────────────┘ │
│                             │
│ [ Card: Compartir terapeuta]│
│  (requires consent share)   │
│                             │
│ [ Explorar evaluación → ]   │
└─────────────────────────────┘
```

### Empty

`EmptyState` — "Completa una evaluación para ver tu plan"

---

## S10 — Historial `/app/history`

```
┌─────────────────────────────┐
│ [TopBar: Historial]          │
├─────────────────────────────┤
│ [Filter chips: Todos|Bio|Dosha]│
│                             │
│ ┌ EvaluationTimelineItem ──┐│
│ │ 26 jul 2026 · Biomagnética││
│ │ Score 68% · 12 señales   ││
│ │ →                        ││
│ └──────────────────────────┘│
│ ┌ EvaluationTimelineItem ──┐│
│ │ 10 jul 2026 · Dosha      ││
│ │ Pitta · Equilibrio medio ││
│ └──────────────────────────┘│
├─────────────────────────────┤
│ [BottomNav: Hist active]    │
└─────────────────────────────┘
```

---

## S11 — Configuración `/app/settings`

### Settings hub

```
┌─────────────────────────────┐
│ ←  {settings.title}         │
├─────────────────────────────┤
│ CUENTA                      │
│ [ Row: Email          → ]   │
│ [ Row: Contraseña     → ]   │
│                             │
│ REGIONAL                    │
│ [ Row: País           → ]   │
│ [ Row: Idioma         → ]   │
│ [ Row: Zona horaria   → ]   │
│ [ Row: Moneda         → ]   │
│ [ Row: Unidades       → ]   │
│                             │
│ PRIVACIDAD                  │
│ [ Row: Privacidad ICE → ]   │
│                             │
│ NOTIFICACIONES              │
│ [ Switch: email ]           │
│ [ Switch: push  ]           │
│                             │
│ [ Cerrar sesión ]           │
└─────────────────────────────┘
```

### Privacidad `/app/settings/privacy`

```
┌─────────────────────────────┐
│ PRIVACIDAD Y DATOS          │
├─────────────────────────────┤
│ [PrivacyActionRow: Export]  │
│  → job async · email link   │
│                             │
│ [PrivacyActionRow: Delete]  │
│  → confirm dialog · 30d grace│
│                             │
│ MARKETING                   │
│ [ Switch: revoke marketing] │
│                             │
│ CONSENTIMIENTOS             │
│ [ List: type · date · v ]   │
└─────────────────────────────┘
```

---

## S12 — Panel Terapeuta

### Dashboard `/therapist/dashboard`

```
┌──────────┬──────────────────────────────────┐
│ SIDEBAR  │ {therapist.dashboard.title}      │
│ Dashboard│                                  │
│ Pacientes│ ┌─────┐ ┌─────┐ ┌─────┐           │
│ Evals    │ │ 24  │ │  3  │ │ 4.8 │           │
│ Agenda   │ │Pacs │ │Pend │ │ ★   │           │
│ Perfil   │ └─────┘ └─────┘ └─────┘           │
│          │                                  │
│          │ EVALUACIONES RECIENTES           │
│          │ [DataTable rows → clinical view] │
└──────────┴──────────────────────────────────┘
```

### Vista clínica `/therapist/evaluations/[id]`

```
┌──────────┬──────────────────────────────────┐
│ SIDEBAR  │ ← Evaluación · {patient_alias}   │
│          │                                  │
│          │ [Badge: ClinicalReport]          │
│          │                                  │
│          │ [ClinicalDataPanel]              │
│          │ PATRONES DETECTADOS              │
│          │ • Pattern A · score 0.82         │
│          │                                  │
│          │ PARES BIOMAGNÉTICOS              │
│          │ | Par | Zona | Obs |            │
│          │                                  │
│          │ [Textarea: notas privadas]       │
│          │                                  │
│          │ {disclaimer.therapist_clinical}  │
└──────────┴──────────────────────────────────┘
```

**Tokens:** `color.therapist.`* · density `default`

---

## S13 — Panel Admin

### Dashboard `/admin`

```
┌──────────┬──────────────────────────────────┐
│ SIDEBAR  │ Admin · Psicorei                 │
│ Dashboard│                                  │
│ Knowledge│ ┌ KB batches ─┐ ┌ Users ────────┐ │
│ Compliance│ │ 1 published │ │ 142 active   │ │
│ Therapists│ └─────────────┘ └───────────────┘ │
│ Users    │                                  │
│          │ ALERTAS                          │
│          │ • 2 terapeutas pending verify    │
│          │ • MX config draft unpublished    │
└──────────┴──────────────────────────────────┘
```

### ICE CMS `/admin/compliance`

```
┌──────────┬──────────────────────────────────┐
│ SIDEBAR  │ Compliance ICE                   │
│          │ [Tabs: Países|Legal|Features|i18n]│
│          │                                  │
│          │ PAÍS: [MX ▼]  Status: Published  │
│          │                                  │
│          │ ┌ country_features ─────────────┐ │
│          │ │ biomagnetic_evaluation  [ON]│ │
│          │ │ ayurveda_evaluation     [OFF]│ │
│          │ │ inference_engine        [OFF]│ │
│          │ └─────────────────────────────┘ │
│          │                                  │
│          │ ┌ feature_flags ────────────────┐ │
│          │ │ therapist_marketplace  50%  │ │
│          │ └─────────────────────────────┘ │
│          │                                  │
│          │ [ Guardar draft ] [ Publicar ]   │
└──────────┴──────────────────────────────────┘
```

### Knowledge Importer (existente)

Mantener UI actual · migrar tokens DS en Fase 3 · añadir link sidebar admin

---

## Responsive summary table

| Pantalla       | Mobile layout                    | Desktop layout         |
| -------------- | -------------------------------- | ---------------------- |
| S01 Landing    | Stack                            | 2-col hero             |
| S03 Onboarding | Full-screen steps                | Centered card max-w-md |
| S04 Dashboard  | BottomNav + cards stack          | Grid 2-col, max-w-3xl  |
| S06 Wizard     | Full-screen                      | max-w-lg centered      |
| S12 Therapist  | Drawer nav                       | Fixed sidebar 240px    |
| S13 Admin      | **Desktop-first** — aviso mobile | Sidebar + tabs         |

---

## i18n namespace map (Fase 3 prep)

| Namespace              | Pantallas                 |
| ---------------------- | ------------------------- |
| `marketing.*`          | S01                       |
| `auth.*`               | S02                       |
| `onboarding.*`         | S03                       |
| `patient.dashboard.*`  | S04                       |
| `patient.evaluation.*` | S05–S07                   |
| `patient.results.*`    | S08                       |
| `patient.plan.*`       | S09                       |
| `patient.history.*`    | S10                       |
| `settings.*`           | S11                       |
| `compliance.*`         | S03, S11, disclaimers all |
| `therapist.*`          | S12                       |
| `admin.*`              | S13                       |

---

## Checklist de aprobación por pantalla

| ID  | Pantalla     | Mobile | Desktop | Estados | Aprobado |
| --- | ------------ | ------ | ------- | ------- | -------- |
| S01 | Landing      | ✓      | ✓       | ✓       | ☐        |
| S02 | Registro     | ✓      | ✓       | ✓       | ☐        |
| S03 | Onboarding   | ✓      | ✓       | ✓       | ☐        |
| S04 | Dashboard    | ✓      | ✓       | ✓       | ☐        |
| S05 | Hub eval     | ✓      | ✓       | ✓       | ☐        |
| S06 | Wizard Bio   | ✓      | ✓       | ✓       | ☐        |
| S07 | Wizard Dosha | ✓      | ✓       | ✓       | ☐        |
| S08 | Resultados   | ✓      | ✓       | ✓       | ☐        |
| S09 | Mi Plan      | ✓      | ✓       | ✓       | ☐        |
| S10 | Historial    | ✓      | ✓       | ✓       | ☐        |
| S11 | Settings     | ✓      | ✓       | ✓       | ☐        |
| S12 | Terapeuta    | ✓      | ✓       | ✓       | ☐        |
| S13 | Admin        | ◐      | ✓       | ✓       | ☐        |

---

_Prototipo wireframe v1.0 — pendiente sign-off producto_
