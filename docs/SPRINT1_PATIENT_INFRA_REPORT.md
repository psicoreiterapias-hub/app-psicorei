# Sprint 1 — Patient Experience Infrastructure Report

**Date:** 2026-07-26  
**Scope:** AppShell, routing, navigation, empty/loading states, motion — **no screens, no wizard, no business logic**

---

## 1. Estructura de rutas implementada

### Marketing (públicas)

| Ruta               | Estado                       |
| ------------------ | ---------------------------- |
| `/`                | Placeholder marketing        |
| `/login`           | Existente (sin modificar UI) |
| `/register`        | Placeholder                  |
| `/forgot-password` | Placeholder                  |

### Paciente (protegidas — middleware)

| Ruta              | Estado                          |
| ----------------- | ------------------------------- |
| `/app`            | Redirect → `/app/dashboard`     |
| `/app/dashboard`  | Placeholder en AppShell         |
| `/app/evaluation` | Placeholder + EmptyState preset |
| `/app/history`    | Placeholder + EmptyState preset |
| `/app/profile`    | Placeholder                     |
| `/app/results`    | Placeholder + EmptyState preset |
| `/app/settings`   | Placeholder                     |

### Terapeuta (protegidas — middleware)

| Ruta                     | Estado      |
| ------------------------ | ----------- |
| `/therapist`             | Placeholder |
| `/therapist/dashboard`   | Placeholder |
| `/therapist/patients`    | Placeholder |
| `/therapist/evaluations` | Placeholder |
| `/therapist/knowledge`   | Placeholder |

### Legacy (sin cambios)

| Ruta            | Notas                         |
| --------------- | ----------------------------- |
| `/evaluacion/*` | Wizard existente — no migrado |

**Fuente de verdad:** `src/config/routes.ts`  
**Middleware:** `src/middleware.ts` — protege `/app/*`, `/therapist/*`, `/admin/*`, `/evaluacion/*`

---

## 2. Componentes reutilizados (Design System v1.2)

| Átomos                       | Uso                                  |
| ---------------------------- | ------------------------------------ |
| Button, Text, Stack, Surface | Empty states, dialogs, notifications |
| Icon, IconButton             | Navigation, banners                  |
| Avatar                       | TopBar                               |
| Skeleton                     | Loading overlay, shimmer             |
| Container                    | Marketing/auth layouts               |

| Providers            | Uso                                |
| -------------------- | ---------------------------------- |
| DesignSystemProvider | Root app (`src/app/providers.tsx`) |
| NotificationProvider | Toasts + banners en shell          |
| DialogProvider       | Modal host en shell                |
| MotionProvider       | Duraciones tokenizadas             |

---

## 3. Nuevos componentes creados

### Molecules (M26 + infra)

| Componente          | ID spec | Propósito                                    |
| ------------------- | ------- | -------------------------------------------- |
| `EmptyState`        | M26     | Estados vacíos reutilizables + presets       |
| `ContentSkeleton`   | —       | Placeholder cards/list/profile               |
| `LoadingOverlay`    | —       | Loading global sin spinners                  |
| `GlobalStateBanner` | —       | Offline, error, sesión, maintenance (visual) |

### Organisms

| Componente         | ID spec     | Propósito                            |
| ------------------ | ----------- | ------------------------------------ |
| `TopBar`           | O02 partial | Título, back, avatar, notificaciones |
| `BottomNavigation` | O04         | Nav paciente 4 tabs                  |
| `NotificationHost` | O23 partial | Render toasts/banners                |
| `DialogHost`       | —           | Render cola de diálogos              |

### Templates

| Componente        | ID spec | Propósito                                          |
| ----------------- | ------- | -------------------------------------------------- |
| `PatientAppShell` | T01     | Safe area, top bar, main, bottom nav, FAB, overlay |

### Motion

| Archivo                     | Propósito                                    |
| --------------------------- | -------------------------------------------- |
| `motion/transitions.ts`     | push, back, modal, bottom-sheet, fade, slide |
| `motion/PageTransition.tsx` | Wrapper de transición                        |
| `globals.css`               | Keyframes 250ms + reduced-motion             |

### App infrastructure

| Archivo                                           | Propósito              |
| ------------------------------------------------- | ---------------------- |
| `src/config/routes.ts`                            | Mapa oficial de rutas  |
| `src/config/patient-navigation.ts`                | Items bottom nav       |
| `src/components/layouts/patient-shell-layout.tsx` | Wiring Next.js → shell |
| `src/components/layouts/route-placeholder.tsx`    | Stubs de ruta          |

---

## 4. Riesgos detectados

| Riesgo                                                           | Impacto                                 | Mitigación                                |
| ---------------------------------------------------------------- | --------------------------------------- | ----------------------------------------- |
| **Dos rutas de evaluación** (`/app/evaluation` vs `/evaluacion`) | Confusión en migración                  | Unificar en sprint de wizard              |
| **Login sin DS**                                                 | Inconsistencia visual post-auth         | Sprint auth UI                            |
| **`/evaluacion` sin AppShell**                                   | UX fragmentada                          | Migrar wizard al shell en sprint dedicado |
| **Therapist shell no implementado**                              | Solo placeholders                       | Sprint portal terapeuta                   |
| **Notification/Dialog hosts básicos**                            | Sin animaciones avanzadas               | Iterar con motion spec §10                |
| **Role-based routing ausente**                                   | Paciente puede acceder a `/therapist/*` | Añadir roles en middleware                |

---

## 5. Recomendaciones — siguiente Sprint

1. **Dashboard paciente** — primera pantalla real dentro del AppShell
2. **Auth UI** — Login/Register con DS + transiciones fade
3. **Migrar `/evaluacion`** → `/app/evaluation` con WizardProgress/Footer (molecules)
4. **Role guard** — paciente vs terapeuta vs admin en middleware
5. **Storybook** — añadir stories TopBar, LoadingOverlay, GlobalStateBanner
6. **Tests** — EmptyState a11y + BottomNavigation keyboard
7. **Chromatic baseline** — capturar PatientAppShell variants

---

## Storybook

| Story            | Path                         |
| ---------------- | ---------------------------- |
| PatientAppShell  | `Templates/PatientAppShell`  |
| EmptyState       | `Molecules/EmptyState`       |
| BottomNavigation | `Organisms/BottomNavigation` |

```bash
npm run storybook
# Navegar a /app/dashboard (autenticado) para ver shell en app
```

---

_Infraestructura lista para montar Landing, Login, Dashboard, Wizard y pantallas clínicas sin duplicar layouts._
