# Fase 2 — Product Design & UI/UX

**Estado:** APROBADO · Implementación Fase 3 en curso  
**Prerequisitos:** Design System v1.1 · ICE schema (00026–00036) · Sprint 1 AppShell  
**Excluido de esta fase:** Motor de Inferencia

**Principio rector:** Psicorei ofrece **orientación de bienestar integral**. No diagnostica, no prescribe, no sustituye atención profesional.

---

## Tabla de contenidos

1. [Arquitectura de información](#1-arquitectura-de-información)
2. [Mapa de navegación](#2-mapa-de-navegación)
3. [User flows](#3-user-flows)
4. [Wireflows por funcionalidad](#4-wireflows-por-funcionalidad)
5. [Design System — tokens, componentes, patrones](#5-design-system)
6. [Biblioteca de componentes reutilizables](#6-biblioteca-de-componentes)
7. [Diseño responsive](#7-diseño-responsive)
8. [Estados globales (loading / empty / error / success)](#8-estados-globales)
9. [Prototipos de pantallas clave](#9-prototipos)
10. [Criterios de aprobación y siguiente fase](#10-criterios-de-aprobación)

**Especificación pantalla por pantalla:** [`PHASE2_SCREEN_SPECS.md`](./PHASE2_SCREEN_SPECS.md)

---

## 1. Arquitectura de información

### 1.1 Dominios de contenido

```
Psicorei
├── Marketing          → descubrimiento, confianza, conversión
├── Auth                 → acceso, registro, recuperación
├── Onboarding (ICE)     → país, idioma, consentimiento, preferencias
├── Paciente             → bienestar personal (Mi Bienestar)
│   ├── Dashboard
│   ├── Evaluación Biomagnética (wizard)
│   ├── Evaluación Dosha (Ayurveda)
│   ├── Resultados & Mi Plan
│   ├── Historial
│   └── Configuración & Privacidad
├── Terapeuta            → práctica profesional (vista técnica)
├── Admin                → operaciones + ICE + KB
└── Legal / Compliance   → documentos, disclaimers (transversal)
```

### 1.2 Modelo mental del usuario (paciente)

| Concepto        | Lenguaje UI (i18n key)                                      | Evitar                        |
| --------------- | ----------------------------------------------------------- | ----------------------------- |
| Evaluación      | `patient.evaluation.title` — "Conoce tu bienestar"          | "Diagnóstico", "Test médico"  |
| Resultados      | `patient.results.title` — "Tu mapa de bienestar"            | "Diagnóstico", "Enfermedad"   |
| Áreas           | `patient.areas.label` — "Áreas de atención"                 | "Patologías", "Enfermedades"  |
| Recomendaciones | `patient.plan.recommendations` — "Sugerencias orientativas" | "Tratamiento", "Prescripción" |
| Dosha           | `patient.dosha.title` — "Tu constitución ayurvédica"        | "Diagnóstico ayurvédico"      |

### 1.3 Separación de vistas (inmutable)

| Vista              | Audiencia         | Contenido                                            |
| ------------------ | ----------------- | ---------------------------------------------------- |
| **WellnessReport** | Paciente          | Scores, áreas, recomendaciones lifestyle, disclaimer |
| **ClinicalReport** | Terapeuta / Admin | Pares biomagnéticos, patrones KB, notas técnicas     |

Nunca mezclar en la misma pantalla paciente.

### 1.4 Jerarquía de profundidad (paciente)

```
Nivel 0  Marketing / Auth
Nivel 1  App Shell — bottom nav (Dashboard · Evaluación · Historial · Perfil)
Nivel 2  Flujos modales / push (Wizard, Dosha, Resultados, Mi Plan)
Nivel 3  Detalle (evaluación histórica, ajuste de privacidad)
```

---

## 2. Mapa de navegación

### 2.1 Rutas propuestas (post-diseño)

| Audiencia  | Ruta                          | Pantalla                    | Nav          |
| ---------- | ----------------------------- | --------------------------- | ------------ |
| Public     | `/`                           | Landing                     | —            |
| Public     | `/register`                   | Registro                    | —            |
| Public     | `/login`                      | Login                       | —            |
| Public     | `/forgot-password`            | Recuperar                   | —            |
| Onboarding | `/onboarding`                 | ICE onboarding (multi-step) | —            |
| Onboarding | `/onboarding/consent`         | Consent gate                | —            |
| Patient    | `/app/dashboard`              | Mi Bienestar                | Tab 1        |
| Patient    | `/app/evaluation`             | Hub evaluaciones            | Tab 2        |
| Patient    | `/app/evaluation/biomagnetic` | Wizard biomagnético         | —            |
| Patient    | `/app/evaluation/dosha`       | Wizard Dosha                | —            |
| Patient    | `/app/results/[id]`           | Resultados                  | —            |
| Patient    | `/app/plan`                   | Mi Plan                     | —            |
| Patient    | `/app/history`                | Historial                   | Tab 3        |
| Patient    | `/app/profile`                | Perfil                      | Tab 4        |
| Patient    | `/app/settings`               | Configuración               | desde Perfil |
| Patient    | `/app/settings/privacy`       | Privacidad ICE              | —            |
| Therapist  | `/therapist/dashboard`        | Panel terapeuta             | Sidebar      |
| Therapist  | `/therapist/patients`         | Pacientes                   | Sidebar      |
| Therapist  | `/therapist/evaluations/[id]` | Vista clínica               | —            |
| Therapist  | `/therapist/schedule`         | Agenda (futuro)             | Sidebar      |
| Therapist  | `/therapist/profile`          | Perfil profesional          | —            |
| Admin      | `/admin`                      | Dashboard admin             | Sidebar      |
| Admin      | `/admin/knowledge`            | Knowledge Importer          | Sidebar      |
| Admin      | `/admin/compliance`           | ICE CMS                     | Sidebar      |
| Admin      | `/admin/therapists`           | Verificación terapeutas     | Sidebar      |
| Legacy     | `/evaluacion/*`               | Deprecar tras migración     | —            |

### 2.2 Diagrama de navegación — Paciente (mobile)

```mermaid
flowchart TB
  subgraph public [Público]
    L[Landing]
    R[Registro]
    LG[Login]
  end

  subgraph onboarding [Onboarding ICE]
    O1[País e idioma]
    O2[Preferencias regionales]
    O3[Consentimientos]
  end

  subgraph shell [App Shell]
    D[Mi Bienestar]
    E[Hub Evaluación]
    H[Historial]
    P[Perfil]
  end

  subgraph flows [Flujos profundos]
    WB[Wizard Biomagnético]
    WD[Wizard Dosha]
    RES[Resultados]
    PLAN[Mi Plan]
    SET[Configuración]
  end

  L --> R --> O1 --> O2 --> O3 --> D
  LG --> D
  D --> E
  E --> WB
  E --> WD
  WB --> RES --> PLAN
  WD --> RES
  H --> RES
  P --> SET
```

### 2.3 Navegación — Terapeuta (desktop sidebar)

```mermaid
flowchart LR
  TD[Dashboard] --> PT[Pacientes]
  PT --> EV[Evaluación clínica]
  TD --> SCH[Agenda]
  TD --> PR[Mi perfil]
```

### 2.4 Navegación — Admin (desktop sidebar)

```mermaid
flowchart LR
  AD[Dashboard] --> KB[Knowledge Importer]
  AD --> ICE[Compliance ICE]
  AD --> TH[Terapeutas]
  AD --> US[Usuarios]
  AD --> AN[Analytics]
```

---

## 3. User flows

### 3.1 Paciente — Registro e internacionalización

```mermaid
sequenceDiagram
  participant U as Usuario
  participant App as Psicorei
  participant ICE as ICE Gate
  participant Auth as Supabase Auth

  U->>App: Landing → Registrarse
  App->>U: Formulario email + password
  U->>Auth: Crear cuenta
  Auth->>App: Session OK
  App->>ICE: consent_status = pending
  App->>U: Onboarding paso 1 — País
  U->>App: Selecciona país, idioma sugerido
  App->>U: Paso 2 — Timezone, moneda, unidades
  App->>U: Paso 3 — T&C + Privacidad + Datos
  U->>App: Acepta obligatorios + opcionales
  ICE->>ICE: user_consents ledger
  App->>U: Dashboard Mi Bienestar
```

### 3.2 Paciente — Evaluación biomagnética

```mermaid
sequenceDiagram
  participant U as Usuario
  participant W as Wizard
  participant QE as Questionnaire Engine
  participant ICE as Disclaimers

  U->>W: Iniciar evaluación
  W->>ICE: Disclaimer evaluation_start
  U->>W: Acepta continuar
  W->>QE: Cargar cuestionario activo
  loop Secciones
    U->>W: Responde preguntas
    W->>W: Autosave respuestas
  end
  U->>W: Completar
  W->>QE: Score preliminar (qe-1.0.0)
  W->>U: Resultados WellnessReport
  U->>U: Mi Plan (recomendaciones lifestyle)
```

### 3.3 Paciente — Evaluación Dosha

```mermaid
sequenceDiagram
  participant U as Usuario
  participant D as Dosha Wizard
  participant ICE as ICE

  U->>D: Desde Hub Evaluación
  D->>ICE: Disclaimer + feature flag ayurveda
  alt Feature disabled
    D->>U: EmptyState "Próximamente en tu país"
  else Enabled
    U->>D: Cuestionario dosha
    D->>U: Resultados dosha + recomendaciones alimentos/hábitos
  end
```

### 3.4 Terapeuta — Revisión clínica

```mermaid
sequenceDiagram
  participant T as Terapeuta
  participant P as Portal
  participant DB as Supabase

  T->>P: Login → Dashboard
  P->>DB: Evaluaciones asignadas / compartidas
  T->>P: Abrir evaluación paciente
  P->>T: ClinicalReport (pares, patrones)
  Note over P,T: Paciente nunca ve esta vista
```

### 3.5 Admin — Publicar país nuevo (ICE)

```mermaid
sequenceDiagram
  participant A as Admin
  participant CMS as ICE CMS
  participant DB as compliance.*

  A->>CMS: Activar país
  A->>CMS: Regional formats + moneda
  A->>CMS: Legal docs + disclaimer supplements
  A->>CMS: country_features ON/OFF
  A->>CMS: Publicar country_config
  CMS->>DB: status = published
  Note over DB: Sin deploy de código
```

---

## 4. Wireflows por funcionalidad

### 4.1 Matriz de funcionalidades

| ID  | Funcionalidad              | Actor          | Wireflow  |
| --- | -------------------------- | -------------- | --------- |
| F01 | Landing & conversión       | Anónimo        | §4.2      |
| F02 | Registro + auth            | Anónimo        | §3.1      |
| F03 | Onboarding ICE             | Paciente nuevo | §3.1      |
| F04 | Consent re-accept          | Paciente       | §4.3      |
| F05 | Dashboard Mi Bienestar     | Paciente       | §4.4      |
| F06 | Evaluación biomagnética    | Paciente       | §3.2      |
| F07 | Evaluación Dosha           | Paciente       | §3.3      |
| F08 | Resultados + Mi Plan       | Paciente       | §4.5      |
| F09 | Historial                  | Paciente       | §4.6      |
| F10 | Configuración & privacidad | Paciente       | §4.7      |
| F11 | Panel terapeuta            | Terapeuta      | §4.8      |
| F12 | Knowledge Importer         | Admin          | existente |
| F13 | ICE CMS                    | Admin          | §4.9      |
| F14 | Verificación terapeutas    | Admin          | §4.10     |

### 4.2 F01 — Landing

```
[Hero: bienestar integral]
     ↓
[Beneficios: evaluación · plan · seguimiento]
     ↓
[Social proof / disclaimer footer]
     ↓
 CTA Primary → /register
 CTA Secondary → /login
```

### 4.3 F04 — Re-aceptación legal

```
[Login OK] → consent_status = reaccept_required?
     ├─ No → App normal
     └─ Sí → [Modal bloqueante LegalReaccept]
              → Mostrar diff resumen (opcional)
              → Aceptar → ledger → complete
              → Rechazar → logout
```

### 4.4 F05 — Dashboard Mi Bienestar

```
[TopBar: saludo + avatar]
[Disclaimer banner inline — dismissible per session]
     ↓
[Card: próxima acción — evaluación pendiente?]
[Card grid: último score · áreas activas · streak bienestar]
[Card: acceso Mi Plan]
[Card: CTA evaluación Dosha si feature ON]
     ↓
 BottomNav activo: Dashboard
```

### 4.5 F08 — Resultados → Mi Plan

```
[Resultados /app/results/:id]
  → Score ring + áreas (WellnessReport)
  → Disclaimer results_summary
  → CTA "Ver Mi Plan" → /app/plan
[Mi Plan]
  → Recomendaciones lifestyle (cards)
  → Sugerencia profesional (si score alto) — NO urgencia médica
  → Compartir con terapeuta (opt-in consent)
```

### 4.6 F09 — Historial

```
[Lista evaluaciones por fecha]
  → Empty: "Aún no tienes evaluaciones"
  → Item tap → Resultados snapshot
  → Badge: Biomagnética | Dosha
  → Metadata: versiones engine (tooltip info)
```

### 4.7 F10 — Configuración & privacidad

```
/settings
  → Cuenta (email, password)
  → Regional (país, idioma, timezone, moneda, unidades) → puede trigger reaccept
  → Notificaciones
  → /settings/privacy
       → Exportar datos (async job)
       → Eliminar cuenta (grace period)
       → Revocar marketing
       → Ver consentimientos históricos
```

### 4.8 F11 — Panel terapeuta

```
/therapist/dashboard
  → Métricas: pacientes activos · evaluaciones pendientes
  → Lista recientes → vista clínica
/therapist/patients
  → Búsqueda · filtros idioma/país
/therapist/evaluations/:id
  → ClinicalReport · pares · patrones KB
  → Notas privadas terapeuta
```

### 4.9 F13 — ICE CMS (admin)

```
/admin/compliance
  ├── Países (activar/desactivar)
  ├── Config por país (draft/publish)
  ├── Legal documents (T&C, privacy)
  ├── Disclaimers (supplements only)
  ├── Traducciones DB
  ├── Features & rollout flags
  └── Plan prices por moneda
```

### 4.10 F14 — Verificación terapeutas

```
/admin/therapists
  → Cola pending
  → Revisar credenciales
  → Aprobar | Suspender
  → País + modalidades visibles en marketplace
```

---

## 5. Design System

### 5.1 Relación con documentos existentes

| Documento                         | Rol en Fase 2                               |
| --------------------------------- | ------------------------------------------- |
| `PSICOREI_DESIGN_SYSTEM_v1.1.md`  | Autoridad visual — **no modificar**         |
| `PSICOREI_COMPONENT_LIBRARY.md`   | Contratos técnicos — **extender**           |
| `src/design-system/` (Sprint 0–1) | Implementación parcial — **completar gaps** |

### 5.2 Tokens (resumen operativo)

| Grupo                           | Uso Fase 2                               |
| ------------------------------- | ---------------------------------------- |
| `color.patient.*`               | Todo portal paciente                     |
| `color.therapist.*` / `pro-600` | Portal terapeuta                         |
| `color.system.*`                | Admin                                    |
| `color.feedback.*`              | success/warning/error/info               |
| `spacing.*` + `density`         | comfort (paciente) · default (terapeuta) |
| `motion.duration.*`             | wizard transitions · page enter          |
| `safeArea.*`                    | mobile notch + bottom nav                |

### 5.3 Patrones nuevos Fase 2

| Patrón                     | ID  | Descripción                                       |
| -------------------------- | --- | ------------------------------------------------- |
| **ConsentGate**            | P01 | Modal/sheet bloqueante legal                      |
| **OnboardingStepper**      | P02 | Progress + back/next + skip disabled on required  |
| **EvaluationHub**          | P03 | Cards biomagnética + dosha + historial reciente   |
| **WellnessScoreRing**      | P04 | Anillo de progreso — no gauge clínico             |
| **AreaAttentionList**      | P05 | Lista áreas con chips, no semáforo rojo alarmista |
| **PlanRecommendationCard** | P06 | Lifestyle tip + icono + disclaimer inline         |
| **PrivacyActionRow**       | P07 | Export/delete/revoke con confirmación             |
| **ClinicalDataPanel**      | P08 | Terapeuta — tabla densa, pro tokens               |
| **CountrySelector**        | P09 | Bandera + nombre i18n + búsqueda                  |
| **LocaleFormatPreview**    | P10 | Preview fecha/moneda en onboarding                |
| **LegalDocumentViewer**    | P11 | Markdown render + scroll + accept checkbox        |
| **FeatureFlagBadge**       | P12 | Admin — rollout % indicator                       |

### 5.4 Wizard language (biomagnética + dosha)

Hereda DS v1.1 §7:

- Una pregunta primaria por pantalla (mobile)
- `WizardProgress` sticky top
- `WizardFooter`: Anterior · Continuar · Guardar y salir
- Category gates entre secciones
- Disclaimer al inicio y antes de resultados
- Autosave indicator en TopBar

---

## 6. Biblioteca de componentes

### 6.1 Estado de implementación

| Estado | Significado                               |
| ------ | ----------------------------------------- |
| ✅     | Implementado Sprint 0–1                   |
| 🔶     | Spec en library, stub parcial             |
| ⬜     | Pendiente Fase 3 (post-aprobación diseño) |

### 6.2 Mapa pantalla → componentes

| Pantalla       | Template               | Organisms                            | Molecules clave                                        |
| -------------- | ---------------------- | ------------------------------------ | ------------------------------------------------------ |
| Landing        | MarketingShell         | Hero, FeatureGrid, FooterLegal       | Button, Text                                           |
| Registro       | AuthShell              | RegisterForm                         | FormField, PasswordInput                               |
| Onboarding ICE | OnboardingShell        | OnboardingStepper                    | CountrySelector, ConsentChecklist, LocaleFormatPreview |
| Dashboard      | **PatientAppShell** ✅ | WellnessDashboard                    | MetricCard, AreaAttentionList, EmptyState ✅           |
| Hub Evaluación | PatientAppShell        | EvaluationHub                        | Card, FeatureFlagGate                                  |
| Wizard Bio     | WizardShell            | Wizard, CategoryGate                 | QuestionInput, ChipGroup, WizardFooter                 |
| Wizard Dosha   | WizardShell            | DoshaQuestion                        | Select, Slider                                         |
| Resultados     | PatientAppShell        | WellnessScoreRing, AreaAttentionList | GlobalStateBanner ✅                                   |
| Mi Plan        | PatientAppShell        | PlanRecommendationList               | PlanRecommendationCard                                 |
| Historial      | PatientAppShell        | EvaluationTimeline                   | ContentSkeleton ✅                                     |
| Settings       | PatientAppShell        | SettingsSections                     | PrivacyActionRow, Switch                               |
| Terapeuta      | TherapistShell ⬜      | ClinicalDataPanel, PatientTable      | DataTable ⬜                                           |
| Admin ICE      | AdminShell ⬜          | ComplianceNav, ConfigEditor          | DataTable, DialogHost ✅                               |

### 6.3 Componentes a crear (prioridad post-aprobación)

**P0 — bloquean Fase 3 ICE UI**

- O07 `OnboardingShell` + P02 `OnboardingStepper`
- P01 `ConsentGate` + P11 `LegalDocumentViewer`
- P09 `CountrySelector` + P10 `LocaleFormatPreview`
- O08 `EvaluationHub`
- P04 `WellnessScoreRing` + P05 `AreaAttentionList` + P06 `PlanRecommendationCard`

**P1 — wizard migración**

- O06 `Wizard` + M33 `WizardProgress` + M34 `WizardFooter`
- M35 `CategoryGate`
- M36 `QuestionInput` (domain molecule — wraps atoms)

**P2 — terapeuta + admin**

- T02 `TherapistShell` + T03 `AdminShell`
- P08 `ClinicalDataPanel`
- O09 `ComplianceCMS` sections

---

## 7. Diseño responsive

### 7.1 Breakpoints (DS v1.1)

| Token     | Ancho  | Estrategia                                                         |
| --------- | ------ | ------------------------------------------------------------------ |
| `mobile`  | 375px  | **Mobile-first** — diseño base                                     |
| `tablet`  | 768px  | 2 columnas dashboard · sidebar colapsable terapeuta                |
| `desktop` | 1280px | Max-width container 1120px paciente · sidebar fija terapeuta/admin |

### 7.2 Reglas por superficie

| Superficie | Mobile                                         | Desktop                                                                    |
| ---------- | ---------------------------------------------- | -------------------------------------------------------------------------- |
| Paciente   | BottomNav ✅ · FAB evaluación · sheets modales | BottomNav → **sidebar opcional oculta** · mismo content max-w-2xl centrado |
| Wizard     | Full-screen · una pregunta                     | Centrado max-w-lg · progress top                                           |
| Terapeuta  | Hamburger → drawer nav                         | Sidebar 240px fija                                                         |
| Admin      | Solo urgentes — preferir desktop               | Sidebar + content 2-col forms                                              |
| Landing    | Stack vertical                                 | Hero 2-col texto + ilustración                                             |

### 7.3 Touch & safe area

- Mínimo touch target 44×44px (paciente)
- `env(safe-area-inset-*)` en TopBar ✅ y BottomNav ✅
- Sticky footer wizard respeta safe-area-bottom

---

## 8. Estados globales

### 8.1 Convención DS (molecules existentes)

| Estado  | Componente                                 | Token visual                                |
| ------- | ------------------------------------------ | ------------------------------------------- |
| Loading | `ContentSkeleton` ✅ · `LoadingOverlay` ✅ | shimmer, no spinner fullscreen salvo submit |
| Empty   | `EmptyState` ✅                            | icono calma + CTA                           |
| Error   | `GlobalStateBanner` ✅                     | feedback.error · acción retry               |
| Success | `NotificationHost` ✅ + inline check       | feedback.success                            |

### 8.2 Matriz por flujo

| Flujo           | Loading                  | Empty                                       | Error                 | Success                    |
| --------------- | ------------------------ | ------------------------------------------- | --------------------- | -------------------------- |
| Landing         | skeleton hero            | —                                           | banner offline        | —                          |
| Registro        | button loading           | —                                           | inline field + banner | redirect onboarding        |
| Onboarding      | skeleton step            | —                                           | banner + retry save   | confetti sutil → dashboard |
| Dashboard       | skeleton cards           | EmptyState "Completa tu primera evaluación" | banner session        | toast refresh OK           |
| Hub evaluación  | skeleton                 | feature off → EmptyState                    | banner                | —                          |
| Wizard          | overlay between sections | —                                           | banner + autosave OK  | progress pulse             |
| Resultados      | skeleton ring            | —                                           | banner + reintentar   | —                          |
| Mi Plan         | skeleton list            | "Sin recomendaciones aún"                   | banner                | —                          |
| Historial       | skeleton list            | EmptyState historial                        | banner                | —                          |
| Settings export | progress inline          | —                                           | banner job failed     | toast + download link      |
| Terapeuta lista | skeleton table           | EmptyState pacientes                        | banner                | —                          |
| Admin ICE       | skeleton form            | —                                           | banner save failed    | toast publish OK           |

### 8.3 Copy de error (i18n — tono wellness)

- Nunca culpar al usuario
- Nunca lenguaje médico en errores
- Siempre ofrecer acción: Reintentar · Contactar soporte · Guardar y salir

---

## 9. Prototipos

Wireframes ASCII detallados, specs de componentes y copy i18n por pantalla:

→ **[PHASE2_SCREEN_SPECS.md](./PHASE2_SCREEN_SPECS.md)**

Pantallas incluidas:

1. Landing
2. Registro
3. Onboarding internacional (3 pasos + consent)
4. Dashboard — Mi Bienestar
5. Hub Evaluación
6. Wizard Biomagnético
7. Wizard Dosha
8. Resultados
9. Mi Plan
10. Historial
11. Configuración + Privacidad
12. Panel Terapeuta (dashboard + clínica)
13. Panel Admin (dashboard + ICE CMS)

---

## 10. Criterios de aprobación

Antes de iniciar **Fase 3 — ICE App Layer**:

- [ ] IA y rutas aprobadas por producto
- [ ] User flows validados (registro → evaluación → plan)
- [ ] Wireflows sin dead-ends
- [ ] Wellness vs Clinical separation confirmada
- [ ] Screen specs revisados (mobile + desktop)
- [ ] Lista P0 componentes acordada
- [ ] Copy i18n keys definidas (es + en mínimo)
- [ ] Estados empty/error por flujo aceptados
- [ ] Legal/compliance UX validado (consent gate)

**Después de aprobación:**

```
Fase 3  → ICE App Layer (next-intl, consent middleware, onboarding)
Fase 4  → Implementación UI pantallas P0 con DS
Fase 5  → Migración wizard legacy → AppShell
Fase 6  → Motor de Inferencia (versiones ya en DB)
```

---

_Documento generado: Fase 2 Product Design · Psicorei · 2026_
