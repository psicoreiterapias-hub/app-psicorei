# Psicorei Component Library — Especificación Técnica v1.0

**Autoridad:** Derivado de `PSICOREI_DESIGN_SYSTEM_v1.1.md` (inmutable)  
**Audiencia:** Frontend Engineers · Storybook · QA · UX Engineering  
**Alcance:** Contratos de componentes — **sin implementación React**  
**Convención de tipos:** TypeScript notation descriptiva (no código ejecutable)

---

## Prefacio

Este documento permite implementar **exactamente** la misma UI sin interpretar diseño. Toda decisión visual no explicitada aquí debe escalarse a Design System v1.1 — no inventarse en código.

**Reglas globales de implementación:**

| Regla    | Valor                                                           |
| -------- | --------------------------------------------------------------- |
| Fuente   | Plus Jakarta Sans                                               |
| Iconos   | Lucide React — outline, set curado DS v1.1                      |
| Tokens   | Solo semánticos `color.{audience}.*`                            |
| Density  | Heredada de shell — `comfort` \| `default` \| `compact`         |
| Dark     | Tokens stub obligatorios — valores `@dark` TBD hasta activación |
| Paciente | Nunca props `audience="clinical"`                               |

---

## Tabla de contenidos

1. [Clasificación Atomic Design](#1-clasificación-atomic-design)
2. [Inventario completo](#2-inventario-completo)
3. [Design Tokens (Utility)](#3-design-tokens-utility)
4. [Atoms — especificaciones](#4-atoms--especificaciones)
5. [Molecules — especificaciones](#5-molecules--especificaciones)
6. [Organisms — especificaciones](#6-organisms--especificaciones)
7. [Templates — especificaciones](#7-templates--especificaciones)
8. [Utility Components](#8-utility-components)
9. [Reglas de composición](#9-reglas-de-composición)
10. [Motion Contract global](#10-motion-contract-global)
11. [Mapa de dependencias](#11-mapa-de-dependencias)
12. [Storybook — convenciones](#12-storybook--convenciones)
13. [Component QA Checklist](#13-component-qa-checklist)
14. [Recomendaciones de implementación](#14-recomendaciones-de-implementación)

---

## 1. Clasificación Atomic Design

| Nivel             | Definición Psicorei                   | Criterio de clasificación                                    |
| ----------------- | ------------------------------------- | ------------------------------------------------------------ |
| **Design Tokens** | Valores primitivos y semánticos       | No renderizan UI. Fuente de verdad.                          |
| **Atoms**         | UI indivisible, una responsabilidad   | No compuesto de otros componentes DS (excepto tokens + Icon) |
| **Molecules**     | 2+ atoms con contrato funcional único | Reutilizable en ≥2 contextos sin lógica de dominio           |
| **Organisms**     | Secciones autónomas de interfaz       | Componen molecules/atoms; pueden tener estado UI local       |
| **Templates**     | Layouts sin datos reales              | Slots para organisms; definen shell y grid                   |
| **Utility**       | Providers, hooks, helpers de DS       | Cross-cutting; no UI directa                                 |

**Por qué no mezclar niveles:** un Atom no importa Organisms. Features (`src/features/`) importan Templates/Organisms — nunca al revés.

---

## 2. Inventario completo

### 2.1 Design Tokens (47 token groups)

`color` · `typography` · `spacing` · `radius` · `border` · `opacity` · `shadow` · `elevation` · `blur` · `motion` · `zIndex` · `breakpoint` · `container` · `safeArea` · `density`

### 2.2 Atoms (38)

| ID  | Componente           | Categoría         |
| --- | -------------------- | ----------------- |
| A01 | Box                  | Layout            |
| A02 | Stack                | Layout            |
| A03 | Grid                 | Layout            |
| A04 | Surface              | Layout            |
| A05 | Spacer               | Layout            |
| A06 | Text (Typography)    | Content           |
| A07 | Icon                 | Content           |
| A08 | Link                 | Content           |
| A09 | Label                | Form              |
| A10 | VisuallyHidden       | A11y              |
| A11 | Button               | Action            |
| A12 | IconButton           | Action            |
| A13 | FloatingActionButton | Action            |
| A14 | Input                | Form              |
| A15 | Textarea             | Form              |
| A16 | Checkbox             | Form              |
| A17 | Radio                | Form              |
| A18 | Switch               | Form              |
| A19 | Slider               | Form              |
| A20 | Chip                 | Data display      |
| A21 | Badge                | Data display      |
| A22 | Tag                  | Data display      |
| A23 | StatusDot            | Data display      |
| A24 | Avatar               | Data display      |
| A25 | Divider              | Layout            |
| A26 | Spinner              | Feedback          |
| A27 | Skeleton             | Feedback          |
| A28 | Progress             | Feedback          |
| A29 | CircularProgress     | Feedback          |
| A30 | Tooltip              | Overlay           |
| A31 | Kbd                  | Content           |
| A32 | ScrollArea           | Layout            |
| A33 | Image                | Media             |
| A34 | Portal               | Utility render    |
| A35 | FocusRing            | A11y              |
| A36 | LiveRegion           | A11y              |
| A37 | Overlay              | Overlay           |
| A38 | PopoverAnchor        | Overlay primitive |

### 2.3 Molecules (42)

| ID  | Componente         |
| --- | ------------------ |
| M01 | FormField          |
| M02 | FormRow            |
| M03 | FormSection        |
| M04 | SearchBar          |
| M05 | PasswordInput      |
| M06 | Select             |
| M07 | MultiSelect        |
| M08 | Autocomplete       |
| M09 | DatePicker         |
| M10 | SegmentedControl   |
| M11 | ButtonGroup        |
| M12 | CardHeader         |
| M13 | CardFooter         |
| M14 | CardBody           |
| M15 | MetricCard         |
| M16 | ChartCard          |
| M17 | RecommendationCard |
| M18 | ProfileCard        |
| M19 | QuestionCard       |
| M20 | ListRow            |
| M21 | FilterChip         |
| M22 | Alert              |
| M23 | Toast              |
| M24 | Snackbar           |
| M25 | Banner             |
| M26 | EmptyState         |
| M27 | Breadcrumb         |
| M28 | TabList            |
| M29 | Tab                |
| M30 | Pagination         |
| M31 | Menu               |
| M32 | MenuItem           |
| M33 | DropdownMenu       |
| M34 | DialogHeader       |
| M35 | DialogFooter       |
| M36 | WizardProgress     |
| M37 | WizardFooter       |
| M38 | CategoryGate       |
| M39 | ScoreRing          |
| M40 | TimelineItem       |
| M41 | FileUploadDropzone |
| M42 | AvatarGroup        |

### 2.4 Organisms (28)

| ID  | Componente           |
| --- | -------------------- |
| O01 | Card                 |
| O02 | Navbar               |
| O03 | Sidebar              |
| O04 | BottomNavigation     |
| O05 | PageHeader           |
| O06 | DashboardHeader      |
| O07 | DataTable            |
| O08 | DataTableToolbar     |
| O09 | Timeline             |
| O10 | Wizard               |
| O11 | EvaluationForm       |
| O12 | QuestionnaireSection |
| O13 | ChipGroup            |
| O14 | GroupedChipSection   |
| O15 | KnowledgeTable       |
| O16 | AnalyticsPanel       |
| O17 | Calendar             |
| O18 | Dialog               |
| O19 | ConfirmationDialog   |
| O20 | Modal                |
| O21 | BottomSheet          |
| O22 | Drawer               |
| O23 | NotificationCenter   |
| O24 | Chart                |
| O25 | Accordion            |
| O26 | Form                 |
| O27 | UserMenu             |
| O28 | SettingsList         |

### 2.5 Templates (12)

| ID  | Template               |
| --- | ---------------------- |
| T01 | PatientShellTemplate   |
| T02 | TherapistShellTemplate |
| T03 | AuthShellTemplate      |
| T04 | DashboardTemplate      |
| T05 | WizardTemplate         |
| T06 | FormTemplate           |
| T07 | DetailTemplate         |
| T08 | SettingsTemplate       |
| T09 | AnalyticsTemplate      |
| T10 | ProfileTemplate        |
| T11 | LandingTemplate        |
| T12 | LoginTemplate          |

### 2.6 Utility Components (8)

| ID  | Utility               |
| --- | --------------------- |
| U01 | ThemeProvider         |
| U02 | DensityProvider       |
| U03 | NotificationProvider  |
| U04 | ReducedMotionProvider |
| U05 | useDensity            |
| U06 | useReducedMotion      |
| U07 | useNotification       |
| U08 | useMediaQuery         |

**Total componentes especificados:** 175 entidades (tokens + UI)

---

## 3. Design Tokens (Utility)

### 3.1 Objetivo

Fuente única de verdad consumida por Tailwind `@theme` y MUI theme espejo.

### 3.2 Contrato de export

```typescript
type TokenExport = {
  primitive: Record<string, string | number>;
  semantic: Record<string, string>;
  component: Record<string, Record<string, string>>;
};
```

### 3.3 Cuándo usar

- **Siempre** en implementación de componentes.
- **Nunca** hardcodear hex/px en features.

### 3.4 Dependencias

Ninguna (raíz del DAG).

---

## 4. Atoms — especificaciones

> Formato por componente: Contrato → API → Variantes → Estados → A11y → Motion → Storybook meta

---

### A11 — Button

**Objetivo:** Acción primaria/secundaria clickable.

**Cuándo usar:** Submit, navegación, confirmación.  
**Cuándo NO:** Navegación inline en texto (Link). Toggle selección (Chip). Icon-only sin label visible (IconButton).

**Responsabilidad:** Renderizar `<button>` o `<a>` estilizado; estados visuales; loading.

**Dependencias:** Text, Icon, Spinner, FocusRing, tokens.

#### API

| Prop          | Tipo                                                           | Default     | Req | Descripción                        |
| ------------- | -------------------------------------------------------------- | ----------- | --- | ---------------------------------- |
| `variant`     | `'primary' \| 'secondary' \| 'ghost' \| 'outline' \| 'danger'` | `'primary'` |     | Estilo visual                      |
| `size`        | `'sm' \| 'md' \| 'lg'`                                         | `'md'`      |     | Altura controlada por density      |
| `loading`     | `boolean`                                                      | `false`     |     | Muestra Spinner; deshabilita click |
| `disabled`    | `boolean`                                                      | `false`     |     |                                    |
| `fullWidth`   | `boolean`                                                      | `false`     |     | Mobile wizard CTA                  |
| `iconLeft`    | `IconName`                                                     | —           |     | Lucide name                        |
| `iconRight`   | `IconName`                                                     | —           |     |                                    |
| `href`        | `string`                                                       | —           |     | Si presente → render `<a>`         |
| `type`        | `'button' \| 'submit' \| 'reset'`                              | `'button'`  |     |                                    |
| `audience`    | `'patient' \| 'therapist' \| 'system'`                         | `'patient'` |     | Mapeo tokens color                 |
| `onClick`     | `(e) => void`                                                  | —           |     | Ignorado si disabled/loading       |
| `children`    | `ReactNode`                                                    | —           | ✓   | Label visible                      |
| `className`   | `string`                                                       | —           |     | Escape hatch — evitar en prod      |
| `data-testid` | `string`                                                       | —           |     | Tests                              |

#### Variantes

| variant   | Token bg                          | Token text           |
| --------- | --------------------------------- | -------------------- |
| primary   | `color.{audience}.action.primary` | neutral-950/90       |
| secondary | secondary-500                     | white                |
| ghost     | transparent                       | primary-600          |
| outline   | transparent                       | neutral-800 + border |
| danger    | error-500                         | white                |

#### Estados

| Estado        | Comportamiento                              |
| ------------- | ------------------------------------------- |
| default       | —                                           |
| hover         | tint opacity-hover 150ms                    |
| focus-visible | FocusRing 2px                               |
| pressed       | scale 0.98 100ms                            |
| disabled      | opacity 0.45; pointer-events none           |
| loading       | aria-busy; label opacity 0; spinner visible |

#### Responsive

`fullWidth=true` default en `< md` cuando usado en WizardFooter (decisión en molecule, no atom).

#### A11y

- Keyboard: Enter/Space
- SR: children text; loading → "Cargando"
- Touch: height ≥ density table DS v1.1
- Contrast: AA primary variant

#### Motion

| Trigger | Duration   | Easing       |
| ------- | ---------- | ------------ |
| hover   | 150ms      | ease-default |
| press   | 100ms      | ease-exit    |
| reduced | none scale | —            |

#### Storybook

- **Title:** `Atoms/Button`
- **Stories:** AllVariants × AllSizes × Loading × Disabled × WithIcons × FullWidth
- **Do:** un primary por vista
- **Don't:** danger para navegación

---

### A12 — IconButton

**Objetivo:** Acción compacta icon-only.

**API (resumen):**

| Prop         | Tipo                                | Default   |
| ------------ | ----------------------------------- | --------- |
| `icon`       | `IconName`                          | req       |
| `aria-label` | `string`                            | req       |
| `variant`    | `'ghost' \| 'outline' \| 'primary'` | `'ghost'` |
| `size`       | `'sm' \| 'md' \| 'lg'`              | `'md'`    |
| `disabled`   | `boolean`                           | `false`   |

**Cuándo NO:** Acción principal wizard (Button con label).

**A11y:** `aria-label` **obligatorio** — falla QA sin él.

---

### A06 — Text (Typography)

**Objetivo:** Render tipográfico tokenizado.

#### API

| Prop        | Tipo                                                                                                                                                     | Default     |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `variant`   | `'display' \| 'display-sm' \| 'heading' \| 'title' \| 'subtitle' \| 'body-lg' \| 'body' \| 'body-sm' \| 'caption' \| 'overline' \| 'button' \| 'helper'` | `'body'`    |
| `as`        | `ElementType`                                                                                                                                            | auto-map    |
| `color`     | `'primary' \| 'secondary' \| 'muted' \| 'disabled' \| 'inherit' \| 'success' \| 'warning' \| 'error'`                                                    | `'primary'` |
| `align`     | `'start' \| 'center' \| 'end'`                                                                                                                           | `'start'`   |
| `truncate`  | `boolean`                                                                                                                                                | `false`     |
| `lineClamp` | `1-3`                                                                                                                                                    | —           |
| `children`  | `ReactNode`                                                                                                                                              | req         |

**Cuándo NO:** Texto interactivo (Link). Labels de form (Label atom).

---

### A14 — Input

**Objetivo:** Campo texto single-line.

#### API

| Prop           | Tipo                                                                        | Default  |
| -------------- | --------------------------------------------------------------------------- | -------- |
| `type`         | `'text' \| 'email' \| 'password' \| 'search' \| 'tel' \| 'url' \| 'number'` | `'text'` |
| `size`         | `'sm' \| 'md' \| 'lg'`                                                      | `'md'`   |
| `value`        | `string`                                                                    | —        |
| `defaultValue` | `string`                                                                    | —        |
| `placeholder`  | `string`                                                                    | —        |
| `disabled`     | `boolean`                                                                   | `false`  |
| `readOnly`     | `boolean`                                                                   | `false`  |
| `error`        | `boolean`                                                                   | `false`  |
| `id`           | `string`                                                                    | auto     |
| `name`         | `string`                                                                    | —        |
| `autoComplete` | `string`                                                                    | —        |
| `inputMode`    | HTMLInputMode                                                               | —        |
| `onChange`     | `(value: string) => void`                                                   | —        |
| `onBlur`       | —                                                                           | —        |
| `leadingIcon`  | `IconName`                                                                  | —        |
| `trailingIcon` | `IconName`                                                                  | —        |

**Estados:** default, hover (border neutral-300), focus (ring), disabled, error (border error-500), readOnly.

**A11y:** asociar con Label via id; error → aria-invalid + aria-describedby.

---

### A20 — Chip

**Objetivo:** Token seleccionable o estático.

#### API

| Prop          | Tipo                                    | Default     |
| ------------- | --------------------------------------- | ----------- |
| `variant`     | `'default' \| 'selected' \| 'disabled'` | `'default'` |
| `interactive` | `boolean`                               | `true`      |
| `selected`    | `boolean`                               | `false`     |
| `dismissible` | `boolean`                               | `false`     |
| `onToggle`    | `(selected: boolean) => void`           | —           |
| `onDismiss`   | `() => void`                            | —           |
| `iconLeft`    | `IconName`                              | —           |
| `children`    | `ReactNode`                             | req         |
| `size`        | `'sm' \| 'md'`                          | `'md'`      |

**Variantes visuales:** default (surface+border) · selected (primary-50+border primary-200) · disabled.

**A11y:** `role="button"` si interactive; `aria-pressed` cuando toggle; dismiss button aria-label="Quitar".

**Motion:** selected bg 200ms ease-spring; reduced → 150ms opacity only.

---

### A21 — Badge

**Objetivo:** Etiqueta compacta no interactiva.

| Prop       | Tipo                                                                                       | Default     |
| ---------- | ------------------------------------------------------------------------------------------ | ----------- |
| `variant`  | `'neutral' \| 'primary' \| 'secondary' \| 'success' \| 'warning' \| 'error' \| 'clinical'` | `'neutral'` |
| `size`     | `'sm' \| 'md'`                                                                             | `'sm'`      |
| `dot`      | `boolean`                                                                                  | `false`     |
| `children` | `ReactNode`                                                                                | req         |

**Cuándo NO:** Selección (Chip). `clinical` solo audience therapist.

---

### A28 — Progress

**Objetivo:** Barra lineal determinada/indeterminada.

| Prop            | Tipo      | Default |
| --------------- | --------- | ------- |
| `value`         | `number`  | 0       |
| `max`           | `number`  | 100     |
| `indeterminate` | `boolean` | `false` |
| `label`         | `string`  | —       |
| `showValueText` | `boolean` | `false` |

**A11y:** role="progressbar" aria-valuenow aria-valuemax aria-valuetext.

---

### A29 — CircularProgress / ScoreRing (atom base)

**Objetivo:** Anillo de progreso; ScoreRing es molecule M39 que compone esto.

| Prop          | Tipo                   | Default     |
| ------------- | ---------------------- | ----------- |
| `value`       | `number`               | req         |
| `max`         | `number`               | 100         |
| `size`        | `'sm' \| 'md' \| 'lg'` | `'md'`      |
| `strokeWidth` | `number`               | 8           |
| `trackColor`  | token                  | neutral-200 |
| `fillColor`   | token                  | primary-300 |

---

### Atoms — tabla resumen (contrato compacto)

| Atom         | Variantes clave       | Estados                          | Dependencias          |
| ------------ | --------------------- | -------------------------------- | --------------------- |
| A01 Box      | —                     | —                                | tokens                |
| A02 Stack    | direction, gap, align | —                                | Box                   |
| A03 Grid     | cols responsive       | —                                | Box                   |
| A04 Surface  | elevation 0-2         | —                                | Box, tokens           |
| A05 Spacer   | size                  | —                                | tokens                |
| A07 Icon     | size xs-xl            | —                                | tokens                |
| A16 Checkbox | —                     | checked, indeterminate, disabled | Icon, FocusRing       |
| A17 Radio    | —                     | selected, disabled               | FocusRing             |
| A18 Switch   | —                     | on, off, disabled                | FocusRing             |
| A19 Slider   | —                     | default, disabled                | FocusRing             |
| A22 Tag      | neutral               | —                                | Text                  |
| A24 Avatar   | sizes, fallback       | loading                          | Text, Image           |
| A26 Spinner  | sm/md/lg              | —                                | Icon animation        |
| A27 Skeleton | text/circle/rect      | pulse                            | tokens                |
| A30 Tooltip  | —                     | open/closed                      | PopoverAnchor, Portal |
| A37 Overlay  | opacity               | —                                | Portal                |

_(Cada atom en implementación requiere ficha Storybook completa siguiendo template §12.)_

---

## 5. Molecules — especificaciones

---

### M01 — FormField

**Objetivo:** Label + control + helper/error unificados.

**Cuándo usar:** Todo input de formulario.  
**Cuándo NO:** Wizard chips (QuestionnaireSection).

**Dependencias:** Label, Input/Textarea/Select/etc., Text (helper), LiveRegion.

#### API

| Prop         | Tipo           | Default |
| ------------ | -------------- | ------- |
| `id`         | `string`       | req     |
| `label`      | `string`       | req     |
| `helperText` | `string`       | —       |
| `errorText`  | `string`       | —       |
| `required`   | `boolean`      | `false` |
| `optional`   | `boolean`      | `false` |
| `children`   | `ReactElement` | req     |
| `hideLabel`  | `boolean`      | `false` |

**Slots:** `children` = single control atom.

**A11y:** label htmlFor; errorText → aria-describedby; required → aria-required.

---

### M04 — SearchBar

**Dependencias:** Input (type search), Icon, optional Button (clear).

| Prop          | Tipo                  | Default     |
| ------------- | --------------------- | ----------- |
| `value`       | `string`              | —           |
| `placeholder` | `string`              | `'Buscar…'` |
| `onChange`    | `(v: string) => void` | —           |
| `onSubmit`    | `() => void`          | —           |
| `debounceMs`  | `number`              | 300         |
| `loading`     | `boolean`             | `false`     |

---

### M15 — MetricCard

**Objetivo:** KPI dashboard.

**Dependencias:** Card (organism) o Surface, Text, Badge, Icon, Sparkline optional.

| Prop         | Tipo                          | Default     |
| ------------ | ----------------------------- | ----------- |
| `label`      | `string`                      | req         |
| `value`      | `string \| number`            | req         |
| `trend`      | `'up' \| 'down' \| 'neutral'` | —           |
| `trendValue` | `string`                      | —           |
| `icon`       | `IconName`                    | —           |
| `variant`    | `'default' \| 'clinical'`     | `'default'` |

**Cuándo NO:** Wizard. Paciente (salvo hub futuro).

---

### M17 — RecommendationCard

| Prop          | Tipo                          | Default    |
| ------------- | ----------------------------- | ---------- |
| `title`       | `string`                      | req        |
| `body`        | `string`                      | req        |
| `icon`        | `IconName`                    | —          |
| `priority`    | `'high' \| 'medium' \| 'low'` | `'medium'` |
| `actionLabel` | `string`                      | —          |
| `onAction`    | `() => void`                  | —          |

**Variantes visuales:** default (primary-50 border subtle).

---

### M22 — Alert (inline)

| Prop          | Tipo                                                       | Default  |
| ------------- | ---------------------------------------------------------- | -------- |
| `variant`     | `'info' \| 'success' \| 'warning' \| 'error' \| 'neutral'` | `'info'` |
| `title`       | `string`                                                   | —        |
| `children`    | `ReactNode`                                                | req      |
| `dismissible` | `boolean`                                                  | `false`  |
| `onDismiss`   | `() => void`                                               | —        |
| `icon`        | `IconName`                                                 | auto     |

**Cuándo NO:** Confirmación blocking (Dialog). Autosave (Toast).

---

### M23-M25 — Toast, Snackbar, Banner

Implementan presentación del **Notification Model PN-1** (DS v1.1 §8).

#### Notification API (shared)

| Prop           | Tipo                                                       | Default                   |
| -------------- | ---------------------------------------------------------- | ------------------------- |
| `id`           | `string`                                                   | auto                      |
| `presentation` | `'toast' \| 'snackbar' \| 'banner'`                        | req                       |
| `variant`      | `'info' \| 'success' \| 'warning' \| 'error' \| 'neutral'` | `'info'`                  |
| `title`        | `string`                                                   | —                         |
| `message`      | `string`                                                   | req                       |
| `action`       | `{ label: string; onClick: () => void }`                   | —                         |
| `dismissible`  | `boolean`                                                  | presentation-dependent    |
| `duration`     | `number`                                                   | toast 3000, snackbar 5000 |
| `priority`     | `'low' \| 'medium' \| 'high'`                              | `'low'`                   |

**Toast:** max 3 stack · top-right desktop · top-center mobile.  
**Snackbar:** action required semantics.  
**Banner:** persistent; max 1 global via NotificationProvider.

---

### M26 — EmptyState

| Prop           | Tipo                                                                             | Default     |
| -------------- | -------------------------------------------------------------------------------- | ----------- |
| `illustration` | `'default' \| 'search' \| 'history' \| 'evaluations' \| 'patients' \| 'offline'` | `'default'` |
| `title`        | `string`                                                                         | req         |
| `description`  | `string`                                                                         | —           |
| `action`       | `{ label: string; onClick: () => void; variant?: ButtonVariant }`                | —           |

---

### M36 — WizardProgress

| Prop          | Tipo     | Default                    |
| ------------- | -------- | -------------------------- |
| `currentStep` | `number` | req                        |
| `totalSteps`  | `number` | req                        |
| `label`       | `string` | auto `Paso {n} de {total}` |

**A11y:** role progressbar; aria-valuetext = label.

---

### M37 — WizardFooter

| Prop              | Tipo         | Default       |
| ----------------- | ------------ | ------------- |
| `onBack`          | `() => void` | —             |
| `onContinue`      | `() => void` | req           |
| `backLabel`       | `string`     | `'Anterior'`  |
| `continueLabel`   | `string`     | `'Siguiente'` |
| `continueLoading` | `boolean`    | `false`       |
| `showBack`        | `boolean`    | `true`        |
| `sticky`          | `boolean`    | `true`        |

**Composición:** Button ghost back + Button primary continue; fullWidth mobile.

---

### M38 — CategoryGate

| Prop       | Tipo                   | Default |
| ---------- | ---------------------- | ------- |
| `question` | `string`               | req     |
| `value`    | `boolean \| null`      | `null`  |
| `onChange` | `(v: boolean) => void` | req     |
| `yesLabel` | `string`               | `'Sí'`  |
| `noLabel`  | `string`               | `'No'`  |

**A11y:** role=radiogroup; options role=radio aria-checked.

**Dependencias:** SegmentedControl o 2× Button; Text; Surface.

---

### M39 — ScoreRing

| Prop       | Tipo           | Default |
| ---------- | -------------- | ------- |
| `score`    | `number`       | req     |
| `maxScore` | `number`       | 100     |
| `label`    | `string`       | —       |
| `sublabel` | `string`       | —       |
| `size`     | `'md' \| 'lg'` | `'lg'`  |

**Dependencias:** CircularProgress, Text.

---

### Molecules — tabla resumen

| ID                     | Slots principales          | Eventos  |
| ---------------------- | -------------------------- | -------- |
| M06 Select             | trigger, options           | onChange |
| M10 SegmentedControl   | segments[]                 | onChange |
| M20 ListRow            | leading, content, trailing | onClick  |
| M27 Breadcrumb         | items[]                    | —        |
| M33 DropdownMenu       | trigger, items             | onSelect |
| M40 TimelineItem       | dot, title, meta, action   | —        |
| M41 FileUploadDropzone | —                          | onFiles  |

---

## 6. Organisms — especificaciones

---

### O01 — Card

**Objetivo:** Unidad de significado elevada (DS gramática §2.2).

#### API

| Prop              | Tipo                                                                                                                                                      | Default     |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `variant`         | `'default' \| 'metric' \| 'recommendation' \| 'profile' \| 'dashboard' \| 'chart' \| 'evaluation' \| 'therapist' \| 'knowledge' \| 'outlined' \| 'ghost'` | `'default'` |
| `feedbackVariant` | `'none' \| 'info' \| 'success' \| 'warning' \| 'error'`                                                                                                   | `'none'`    |
| `padding`         | `'none' \| 'sm' \| 'md' \| 'lg'`                                                                                                                          | `'md'`      |
| `interactive`     | `boolean`                                                                                                                                                 | `false`     |
| `onClick`         | `() => void`                                                                                                                                              | —           |
| `header`          | `ReactNode`                                                                                                                                               | —           |
| `footer`          | `ReactNode`                                                                                                                                               | —           |
| `children`        | `ReactNode`                                                                                                                                               | req         |

#### Variantes — reglas

| variant        | Padding | Elevation          | Uso                       |
| -------------- | ------- | ------------------ | ------------------------- |
| default        | md      | border L1          | Contenido general         |
| metric         | md      | shadow-sm          | KPI                       |
| recommendation | lg      | primary-50 border  | Wellness rec              |
| profile        | lg      | shadow-sm          | Avatar block              |
| dashboard      | sm      | shadow-xs          | Widget terapeuta          |
| chart          | md      | shadow-sm          | ChartCard wrapper         |
| evaluation     | none    | border subtle      | NO padding interno wizard |
| therapist      | sm      | compact density    | Clinical panels           |
| knowledge      | md      | left accent border | KB batch                  |
| outlined       | md      | border only        | Flat emphasis             |
| ghost          | md      | none               | List container            |

**Estados:** default, hover (if interactive), focus-visible, disabled.

---

### O10 — Wizard

**Objetivo:** Orquestar flujo multi-paso evaluación (DS §7).

#### API

| Prop               | Tipo                      | Default        |
| ------------------ | ------------------------- | -------------- |
| `currentStepIndex` | `number`                  | req            |
| `steps`            | `WizardStep[]`            | req            |
| `onStepChange`     | `(index: number) => void` | req            |
| `onComplete`       | `() => void`              | —              |
| `renderStep`       | `(step) => ReactNode`     | —              |
| `maxWidth`         | `'sm' \| 'md'`            | `'sm'` (640px) |
| `stickyProgress`   | `boolean`                 | `true`         |
| `stickyFooter`     | `boolean`                 | `true`         |

```typescript
type WizardStep = {
  id: string;
  title: string;
  subtitle?: string;
  optional?: boolean;
};
```

**Slots:** `header` (WizardProgress), `content`, `footer` (WizardFooter).

**Dependencias:** WizardProgress, WizardFooter, Stack, Text — **no** Card por step.

**Motion:** step transition fade+translateY 8px 250ms ease-enter.

---

### O11 — EvaluationForm

**Objetivo:** Questionnaire pattern completo — dominio UI sin lógica inferencia.

| Prop               | Tipo                              | Default                |
| ------------------ | --------------------------------- | ---------------------- |
| `sections`         | `QuestionnaireSection[]`          | req                    |
| `responses`        | `Record<string, ResponseValue>`   | req                    |
| `gates`            | `Record<string, boolean \| null>` | req                    |
| `onGateChange`     | `(sectionId, value) => void`      | req                    |
| `onToggleChip`     | `(questionId, selected) => void`  | req                    |
| `onFollowupChange` | `(questionId, value) => void`     | —                      |
| `audience`         | `'patient'`                       | `'patient'` (fixed v1) |

**Dependencias:** O12 QuestionnaireSection, M38 CategoryGate, O13 ChipGroup.

---

### O12 — QuestionnaireSection

| Prop           | Tipo              | Default           |
| -------------- | ----------------- | ----------------- |
| `title`        | `string`          | req               |
| `subtitle`     | `string`          | —                 |
| `gateQuestion` | `string`          | —                 |
| `gateValue`    | `boolean \| null` | —                 |
| `groups`       | `ChipGroup[]`     | req               |
| `showContent`  | `boolean`         | derived from gate |

---

### O07 — DataTable

| Prop             | Tipo                           | Default     |
| ---------------- | ------------------------------ | ----------- |
| `columns`        | `ColumnDef[]`                  | req         |
| `data`           | `T[]`                          | req         |
| `sortable`       | `boolean`                      | `true`      |
| `loading`        | `boolean`                      | `false`     |
| `emptyState`     | `EmptyStateProps`              | —           |
| `density`        | `'default' \| 'compact'`       | `'default'` |
| `onRowClick`     | `(row) => void`                | —           |
| `responsiveMode` | `'table' \| 'cards' \| 'auto'` | `'auto'`    |

**A11y:** th scope; aria-sort; mobile cards preserve labels.

---

### O18 — Dialog

| Prop                  | Tipo                             | Default |
| --------------------- | -------------------------------- | ------- |
| `open`                | `boolean`                        | req     |
| `onOpenChange`        | `(open: boolean) => void`        | req     |
| `size`                | `'sm' \| 'md' \| 'lg' \| 'full'` | `'md'`  |
| `title`               | `string`                         | req     |
| `description`         | `string`                         | —       |
| `children`            | `ReactNode`                      | —       |
| `footer`              | `ReactNode`                      | —       |
| `closeOnOverlayClick` | `boolean`                        | `true`  |
| `closeOnEscape`       | `boolean`                        | `true`  |

**Motion:** overlay fade 200ms; content scale 0.96→1 250ms ease-enter.

**A11y:** focus trap; aria-modal; return focus.

---

### O19 — ConfirmationDialog

Extends Dialog — preset destructive/info.

| Prop           | Tipo                              | Default       |
| -------------- | --------------------------------- | ------------- |
| `variant`      | `'danger' \| 'warning' \| 'info'` | `'danger'`    |
| `confirmLabel` | `string`                          | `'Confirmar'` |
| `cancelLabel`  | `string`                          | `'Cancelar'`  |
| `onConfirm`    | `() => void`                      | req           |
| `loading`      | `boolean`                         | `false`       |

---

### O03 — Sidebar

| Prop                | Tipo          | Default |
| ------------------- | ------------- | ------- |
| `items`             | `NavItem[]`   | req     |
| `collapsed`         | `boolean`     | `false` |
| `onCollapsedChange` | `(v) => void` | —       |
| `activeId`          | `string`      | —       |
| `header`            | `ReactNode`   | —       |
| `footer`            | `ReactNode`   | —       |

**Responsive:** drawer < lg; fixed ≥ lg.

---

### O04 — BottomNavigation

| Prop       | Tipo              | Default |
| ---------- | ----------------- | ------- |
| `items`    | `NavItem[]` (3-5) | req     |
| `activeId` | `string`          | req     |
| `onChange` | `(id) => void`    | req     |

**A11y:** nav aria-label; aria-current on active; 44px min touch.

---

### Organisms — tabla resumen

| ID                  | Variantes                    | Estados especiales |
| ------------------- | ---------------------------- | ------------------ |
| O05 PageHeader      | default, withActions         | —                  |
| O06 DashboardHeader | filters slot                 | —                  |
| O09 Timeline        | vertical                     | empty              |
| O15 KnowledgeTable  | sort, filter                 | loading, empty     |
| O16 AnalyticsPanel  | 1-2 charts                   | loading            |
| O21 BottomSheet     | snap points                  | drag dismiss       |
| O24 Chart           | line, bar, area, radar, ring | loading, empty     |
| O25 Accordion       | single, multi                | expanded           |

---

## 7. Templates — especificaciones

Templates **no contienen datos de negocio**. Solo slots + shell + density default.

### T01 — PatientShellTemplate

| Slot               | Contenido          |
| ------------------ | ------------------ |
| `header`           | Navbar optional    |
| `main`             | page content       |
| `bottomNav`        | BottomNavigation   |
| `notificationHost` | NotificationCenter |

**Props:** `density='comfort'` fixed.

---

### T02 — TherapistShellTemplate

| Slot      | Contenido           |
| --------- | ------------------- |
| `sidebar` | Sidebar             |
| `topBar`  | SearchBar, UserMenu |
| `main`    | content             |

**Props:** `density='default'`.

---

### T05 — WizardTemplate

| Slot          | Orden obligatorio |
| ------------- | ----------------- |
| `progress`    | 1 sticky          |
| `orientation` | 2                 |
| `guidance`    | 3 optional        |
| `content`     | 4 focal           |
| `footer`      | 5 sticky          |

**Props:** maxWidth 640px; density comfort.

---

### Templates — lista slots

| Template      | Density         | Max-width |
| ------------- | --------------- | --------- |
| T03 AuthShell | comfort         | 480px     |
| T04 Dashboard | default         | 1440px    |
| T06 Form      | comfort/default | 640/960   |
| T07 Detail    | default         | 1280px    |
| T08 Settings  | default         | 640px     |
| T11 Landing   | comfort         | 1280px    |
| T12 Login     | comfort         | 480px     |

---

## 8. Utility Components

### U03 — NotificationProvider

**API:** `show(notification: NotificationPayload): string` · `dismiss(id)` · `dismissAll()`

**Responsabilidad:** Queue toast max 3; single banner; portal render.

### U02 — DensityProvider

**API:** `density: 'comfort' | 'default' | 'compact'`

**Regla:** Templates setean; features no override.

---

## 9. Reglas de composición

### 9.1 Jerarquías permitidas

```
Template
  └── Organism (1+)
        └── Molecule (0+)
              └── Atom (1+)
```

**Prohibido:** Organism → Template · Atom → Organism (directo, salvo Slot).

### 9.2 Patrones de composición oficial

#### Dashboard terapeuta

```
TherapistShellTemplate
  └── DashboardHeader (O06)
        └── SearchBar (M04) + FilterChip[] (M21) + Button (A11)
  └── Grid (A03)
        └── MetricCard[] (M15) × 3-4
  └── ChartCard (M16) | DataTable (O07)
  └── RecommendationCard[] (M17) optional
```

#### Wizard evaluación paciente

```
WizardTemplate (T05)
  └── Wizard (O10)
        ├── WizardProgress (M36)
        ├── Text title + subtitle (A06)
        ├── CategoryGate (M38)
        ├── QuestionnaireSection (O12)
        │     └── GroupedChipSection (O14)
        │           └── ChipGroup (O13) → Chip (A20)
        └── WizardFooter (M37)
```

#### Resultados paciente

```
DetailTemplate (T07)
  └── ScoreRing (M39)
  └── Chart (O24) bar variant
  └── RecommendationCard[] (M17)
  └── Alert disclaimer (M22)
  └── Button primary (A11)
```

#### Knowledge admin

```
TherapistShellTemplate (compact)
  └── PageHeader (O05)
  └── KnowledgeTable (O15)
  └── Drawer (O22) detail optional
```

#### Notificaciones

```
NotificationProvider (U03)
  ├── Toast (M23) — autosave, copy
  ├── Snackbar (M24) — undo
  └── Banner (M25) — offline, quota
```

### 9.3 Anti-patterns (casos incorrectos)

| Incorrecto                   | Correcto                |
| ---------------------------- | ----------------------- |
| Card por cada chip           | ChipGroup on background |
| Dialog para toast success    | Toast                   |
| Button primary × 2 en footer | Primary + ghost         |
| MetricCard en wizard         | WizardProgress only     |
| clinical Badge en paciente   | neutral Badge           |
| Tabla sin empty state        | EmptyState in DataTable |
| Tooltip como única label     | Visible Label           |
| Pie chart paciente           | Bar + table alt         |

---

## 10. Motion Contract global

### 10.1 Tokens referencia

Ver DS v1.1 §9. Implementación usa CSS variables `--motion-duration-*`, `--motion-ease-*`.

### 10.2 Matriz por interacción

| Interacción       | Enter                                   | Exit                 | Hover         | Click | Reduced        |
| ----------------- | --------------------------------------- | -------------------- | ------------- | ----- | -------------- |
| **Page**          | fade 250ms ease-enter                   | fade 150ms ease-exit | —             | —     | fade 150ms     |
| **Wizard step**   | opacity+translateY(8px) 250ms           | opacity 150ms        | —             | —     | fade 150ms     |
| **Dialog**        | overlay 200ms + scale 0.96→1 250ms      | reverse 200ms        | —             | —     | fade only      |
| **Bottom Sheet**  | translateY(100→0) 250ms ease-enter      | translateY 200ms     | —             | drag  | fade           |
| **Dropdown menu** | opacity+translateY(-4px) 150ms          | 100ms                | item bg 150ms | —     | opacity        |
| **Tooltip**       | opacity 150ms delay 300ms               | 100ms                | —             | —     | no delay       |
| **Toast**         | translateX(16→0)+opacity 250ms          | opacity 150ms        | —             | —     | opacity        |
| **Chip select**   | bg 200ms spring                         | —                    | border 150ms  | —     | bg 150ms       |
| **Skeleton**      | pulse 1.5s infinite                     | —                    | —             | —     | static gray    |
| **Spinner**       | rotate 800ms linear ∞                   | —                    | —             | —     | optional text  |
| **Chart enter**   | draw/path 400ms ease-enter stagger 50ms | —                    | —             | —     | instant        |
| **Accordion**     | height 250ms ease-default               | 200ms                | —             | —     | instant expand |

### 10.3 Stagger rules

- Card grid enter: max 5 items, delay 50ms incremental
- List rows: no stagger > 300ms total
- Wizard: **no stagger** on chips (appear together 250ms)

---

## 11. Mapa de dependencias

### 11.1 DAG — capa 0-1 (fundación)

```
DesignTokens
  ├── ThemeProvider (U01)
  ├── DensityProvider (U02)
  └── ReducedMotionProvider (U04)
```

### 11.2 Capa 2 (atoms layout/content)

```
Box → Stack, Grid, Surface, Spacer, ScrollArea
Text, Icon, Link, Label, VisuallyHidden, Kbd
FocusRing, LiveRegion, Portal, Overlay, PopoverAnchor
```

### 11.3 Capa 3 (atoms interactive)

```
Button → Icon, Text, Spinner, FocusRing
IconButton → Icon, FocusRing
Input → Icon, FocusRing
Checkbox, Radio, Switch, Slider → FocusRing, Icon
Chip → Text, Icon, FocusRing
Progress, CircularProgress → tokens
Tooltip → PopoverAnchor, Portal
Avatar → Text, Image
Spinner → Icon
Skeleton → tokens
```

### 11.4 Capa 4 (molecules)

```
FormField → Label, Text, Input|Textarea|Select
SearchBar → Input, Icon, Button
PasswordInput → FormField, Input, IconButton
Select, MultiSelect, Autocomplete → FormField, Input, DropdownMenu
CardHeader/Body/Footer → Text, Box
MetricCard → Card(O01), Text, Badge, Icon
ChartCard → Card, Chart(O24)
RecommendationCard → Card, Text, Button, Icon
ProfileCard → Card, Avatar, Text, Button
CategoryGate → SegmentedControl|Button, Text, Surface
WizardProgress → Progress, Text
WizardFooter → Button, Box
Toast, Snackbar, Banner → Alert patterns, Icon, Text, Button
EmptyState → Text, Button, Illustration
DropdownMenu → Menu, MenuItem, Portal
ScoreRing → CircularProgress, Text
TimelineItem → Text, Badge, Link
FileUploadDropzone → Surface, Text, Button, Icon
```

### 11.5 Capa 5 (organisms)

```
Card → CardHeader, CardBody, CardFooter, Surface
Dialog → DialogHeader, DialogFooter, Overlay, Portal, FocusRing
ConfirmationDialog → Dialog, Button
Wizard → WizardProgress, WizardFooter, Stack, Text
EvaluationForm → QuestionnaireSection, CategoryGate, ChipGroup
QuestionnaireSection → CategoryGate, GroupedChipSection, Text
ChipGroup → Chip
DataTable → ListRow, EmptyState, Skeleton, Pagination
Navbar → Link, Avatar, IconButton
Sidebar → ListRow, Icon, Text
BottomNavigation → Icon, Text
PageHeader, DashboardHeader → Text, Breadcrumb, Button, SearchBar
Timeline → TimelineItem
NotificationCenter → Toast, Snackbar, Banner
Chart → CircularProgress (ring), tokens chart
AnalyticsPanel → ChartCard, MetricCard, DataTable
KnowledgeTable → DataTable, Badge, StatusDot
```

### 11.6 Capa 6 (templates)

```
PatientShellTemplate → Navbar, BottomNavigation, NotificationCenter
TherapistShellTemplate → Sidebar, PageHeader slot, NotificationCenter
WizardTemplate → Wizard slot, WizardFooter
(etc. — templates solo referencian organisms, nunca features)
```

### 11.7 Verificación anti-circular

| Prohibido                        | Razón                                            |
| -------------------------------- | ------------------------------------------------ |
| Button → Dialog                  | Dialog usa Button                                |
| Chip → EvaluationForm            | EvaluationForm usa Chip                          |
| Card → MetricCard → Card         | MetricCard usa Card organism — OK unidireccional |
| Wizard → EvaluationForm → Wizard | EvaluationForm no importa Wizard organism        |

**Regla:** dependencias solo hacia abajo en capas. Molecule no importa Organism.

---

## 12. Storybook — convenciones

### 12.1 Estructura títulos

```
Design Tokens / Color
Design Tokens / Typography
Atoms / Button
Molecules / FormField
Organisms / Wizard
Templates / WizardTemplate
Patterns / Dashboard (composición docs-only)
```

### 12.2 Template de story obligatorio

Cada componente incluye:

| Campo              | Contenido                                       |
| ------------------ | ----------------------------------------------- |
| **Title**          | Nivel Atomic / Nombre                           |
| **Description**    | Objetivo + cuándo usar/no usar (copy from spec) |
| **ArgTypes**       | Todas las props documentadas                    |
| **Stories**        | Default, AllVariants, AllSizes, AllStates       |
| **Play functions** | Keyboard test (focus, enter) — organisms+       |
| **A11y panel**     | violations = 0 para merge                       |
| **Viewport**       | mobile, tablet, desktop snapshots               |
| **Density**        | comfort + compact side-by-side (organisms)      |

### 12.3 Stories mínimas por nivel

| Nivel    | Stories requeridas                                 |
| -------- | -------------------------------------------------- |
| Atom     | Default, Variants, Sizes, Disabled, Focus (pseudo) |
| Molecule | Default, Error state, With slot content            |
| Organism | Default, Loading, Empty, Responsive                |
| Template | Slot placeholders, Anatomy diagram                 |

### 12.4 Docs MDX sections

1. Overview
2. Props table
3. Variants gallery
4. States gallery
5. Accessibility notes
6. Do / Don't
7. Composition examples
8. Edge cases

### 12.5 Edge cases globales

- Text overflow truncado vs wrap en Chip
- 0 items DataTable
- 100+ chips wrap
- Dialog con scroll body
- Toast queue overflow (>3)
- Wizard paso 1 y paso final
- Offline banner + dialog simultáneo (banner wins)

---

## 13. Component QA Checklist

**Obligatoria por componente antes de merge a `design-system/`:**

| #   | Criterio                                                   |
| --- | ---------------------------------------------------------- |
| □   | Responsive: mobile, tablet, desktop verificados            |
| □   | Keyboard: tab order lógico; Enter/Space; Escape si overlay |
| □   | Screen Reader: roles, labels, live regions                 |
| □   | Dark Mode Ready: consume semantic tokens con par @dark     |
| □   | Tokens: cero hardcoded color/spacing/radius                |
| □   | Motion: tokens duration/ease; reduced-motion variant       |
| □   | Loading state implementado (si async)                      |
| □   | Error state implementado (si aplica)                       |
| □   | Empty state implementado (si lista/contenedor)             |
| □   | Skeleton variant (si data fetch)                           |
| □   | Unit tests: render + interaction crítica                   |
| □   | Storybook: todas stories mínimas + a11y 0 violations       |
| □   | Documentation MDX completa                                 |
| □   | Density: comfort y default verificados                     |
| □   | Audience: clinical tokens no leak en patient stories       |
| □   | Touch targets: 44px paciente mobile                        |
| □   | Contraste AA estados default/hover/disabled                |

---

## 14. Recomendaciones de implementación

### 14.1 Orden de build (sprint 0-3)

| Sprint | Entregables                                                                   |
| ------ | ----------------------------------------------------------------------------- |
| 0      | tokens JSON → CSS → Tailwind @theme; Providers U01-U04                        |
| 1      | Atoms: Text, Box, Stack, Icon, Button, Input, Label, FocusRing                |
| 2      | Atoms: Chip, Badge, Spinner, Skeleton, Progress + Molecules: FormField, Alert |
| 3      | Molecules: WizardProgress, WizardFooter, CategoryGate, EmptyState, Toast      |
| 4      | Organisms: Card, Dialog, ChipGroup, Wizard                                    |
| 5      | Organisms: DataTable, Navbar, Sidebar, BottomNav                              |
| 6      | Templates shells + Storybook complete                                         |

### 14.2 Stack técnico recomendado

| Concern         | Elección                                                         |
| --------------- | ---------------------------------------------------------------- |
| Primitives a11y | Radix UI / Base UI (Dialog, Popover, Select) — styled con tokens |
| Icons           | lucide-react                                                     |
| Styling         | Tailwind 4 + CVA (class-variance-authority) para variants        |
| Types           | TypeScript strict; props exportadas                              |
| Tests           | Vitest + Testing Library + axe-core                              |
| Storybook       | 8.x, a11y addon, viewport addon                                  |
| MUI             | Solo si DataGrid requerido — import theme from tokens/mui        |

### 14.3 Convenciones de archivos

```
components/button/
  button.types.ts      # props interface
  button.variants.ts   # CVA variants
  button.tsx           # component
  button.stories.tsx
  button.test.tsx
  button.mdx
  index.ts             # public export
```

### 14.4 Props naming

- Eventos: `on` prefix · booleanos sin `is` prefix (except `loading`, `disabled` legacy HTML alignment)
- Slots: prefer `children` + named slots via props (`header`, `footer`)
- No `className` en organisms — solo atoms/molecules escape hatch documentado

### 14.5 Versionado component library

- Semver independiente del DS: `@psicorei/ui@1.0.0` al publicar package
- Breaking prop change = major bump

---

## Apéndice A — Props TypeScript consolidadas (Atoms críticos)

```typescript
// Referencia rápida — no implementación

type ButtonVariant = "primary" | "secondary" | "ghost" | "outline" | "danger";
type Size = "sm" | "md" | "lg";
type Audience = "patient" | "therapist" | "system";
type FeedbackVariant = "info" | "success" | "warning" | "error" | "neutral";
type Density = "comfort" | "default" | "compact";

interface ButtonProps {
  variant?: ButtonVariant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  iconLeft?: IconName;
  iconRight?: IconName;
  href?: string;
  type?: "button" | "submit" | "reset";
  audience?: Audience;
  onClick?: (e: MouseEvent) => void;
  children: ReactNode;
}

interface ChipProps {
  selected?: boolean;
  interactive?: boolean;
  dismissible?: boolean;
  onToggle?: (selected: boolean) => void;
  onDismiss?: () => void;
  size?: "sm" | "md";
  children: ReactNode;
}

interface CardProps {
  variant?:
    | "default"
    | "metric"
    | "recommendation"
    | "profile"
    | "dashboard"
    | "chart"
    | "evaluation"
    | "therapist"
    | "knowledge"
    | "outlined"
    | "ghost";
  feedbackVariant?: "none" | FeedbackVariant;
  interactive?: boolean;
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}

interface WizardProps {
  currentStepIndex: number;
  steps: Array<{ id: string; title: string; subtitle?: string }>;
  onStepChange: (index: number) => void;
  onComplete?: () => void;
  stickyProgress?: boolean;
  stickyFooter?: boolean;
}
```

---

## Apéndice B — Storybook story list (mínimo 120 stories)

| Componente            | # stories mín |
| --------------------- | ------------- |
| Button                | 8             |
| Chip                  | 6             |
| Input                 | 7             |
| FormField             | 5             |
| Card                  | 12 (variants) |
| Dialog                | 6             |
| Wizard                | 8             |
| DataTable             | 7             |
| Toast/Banner/Snackbar | 9             |
| EmptyState            | 6             |
| _(resto)_             | 3-5 each      |

**Total mínimo estimado:** ~130 stories para cobertura QA merge.

---

## Apéndice C — Trazabilidad DS v1.1

| DS v1.1 sección      | Component Library sección      |
| -------------------- | ------------------------------ |
| Gramática visual §2  | Card rules O01, composition §9 |
| Layout language §3   | Templates §7                   |
| Density §4           | DensityProvider, size tables   |
| Color semantic §5    | audience prop, Badge clinical  |
| Wizard language §7   | O10, M36-M38, T05              |
| Notification PN-1 §8 | M23-M25, U03                   |
| Motion §9            | Motion contract §10            |
| A11y §10             | Per-component + QA §13         |
| UX principles §11    | Storybook Do/Don't             |

---

**Psicorei Component Library v1.0 — Especificación cerrada para implementación.**  
**Próximo paso autorizado:** Sprint 0 tokens + Atoms foundation + Storybook scaffold — sin pantallas de producto.
