# Psicorei Design System v1.1

**Documento maestro de diseño — autoridad máxima del proyecto**  
**Versión:** 1.1 · **Estado:** Especificación cerrada para implementación  
**Audiencia:** Product Design · Engineering · QA · Content  
**Alcance:** Design Language completo — sin pantallas, sin código

**Principio rector:** Psicorei no es un catálogo de componentes. Es un **lenguaje visual** que traduce bienestar, confianza y claridad en cada decisión de interfaz.

---

## Tabla de contenidos

1. [Fundamentos y tokens heredados (v1.0)](#1-fundamentos)
2. [Gramática visual](#2-gramática-visual)
3. [Layout language](#3-layout-language)
4. [Density system](#4-density-system)
5. [Color semántico](#5-color-semántico)
6. [Patterns](#6-patterns)
7. [Wizard language](#7-wizard-language)
8. [Notification system](#8-notification-system)
9. [Motion language](#9-motion-language)
10. [Accessibility specification](#10-accessibility-specification)
11. [UX principles](#11-ux-principles)
12. [Design QA checklist](#12-design-qa-checklist)
13. [Governance y evolución](#13-governance)

---

## 1. Fundamentos

### 1.1 Identidad

| Atributo   | Dirección                                                                               |
| ---------- | --------------------------------------------------------------------------------------- |
| Sensación  | Calma · armonía · confianza · bienestar · simplicidad · profesionalismo                 |
| Referentes | Apple Health (claridad) · Calm/Headspace (calma) · Linear/Stripe (eficiencia terapeuta) |
| Prohibido  | Estética hospitalaria · negro puro · rojos agresivos · densidad ERP en paciente         |

### 1.2 Tipografía — decisión cerrada v1.1

**Fuente UI única:** Plus Jakarta Sans (400 · 500 · 600)

**Display serif:** prohibida en UI funcional v1.1. Reservada exclusivamente para marketing externo (fuera de app). Dentro de la app, Display = Plus Jakarta Sans 600 con escala display.

**Razón:** una sola voz evita deriva entre wizard, dashboard y admin.

### 1.3 Paleta base (primitiva)

| Token primitivo | Hex       | Rol                                                                      |
| --------------- | --------- | ------------------------------------------------------------------------ |
| primary-300     | `#73C5B4` | Marca · acción · progreso                                                |
| secondary-500   | `#7B4AA5` | Acento marca · dosha · gráficas secundarias                              |
| neutral-50      | `#F7F5F2` | Background app                                                           |
| surface         | `#FFFFFF` | Superficies elevadas                                                     |
| neutral-200     | `#ECECEC` | Bordes                                                                   |
| neutral-800     | `#3E4A59` | Texto principal                                                          |
| pro-600         | `#5C6BC0` | **Nuevo v1.1** — UI terapeuta/clínica (NO confundir con secondary marca) |

### 1.4 Estructura del Design System (referencia arquitectura FE)

```
design-system/
├── tokens/          → fuente de verdad
├── theme/           → Tailwind + MUI espejo
├── primitives/
├── components/
├── patterns/
├── layouts/
└── docs/            → este documento
```

---

## 2. Gramática visual

La gramática visual son las **reglas invariantes** que gobiernan toda composición. Ninguna pantalla las puede violar sin excepción documentada.

### 2.1 Capas de superficie

| Capa               | Token                          | Cuándo usar                                        | Cuándo NO usar                                     |
| ------------------ | ------------------------------ | -------------------------------------------------- | -------------------------------------------------- |
| **Background**     | `color.background.default`     | Canvas de app, áreas de descanso visual, wizard    | Contener formularios sin agrupación · datos densos |
| **Surface**        | `color.surface.default`        | Inputs, chips, filas interactivas sobre background | Pantalla completa · reemplazar cards               |
| **Surface raised** | surface + elevation-1 O border | Cards, modales, dropdowns                          | Elementos inline · cada fila de lista              |
| **Overlay**        | `color.overlay` @ 48%          | Detrás de modal/sheet                              | Detrás de contenido no bloqueado                   |

**Regla de oro:** Background = **contexto**. Surface = **objeto interactivo o agrupable**. Card = **unidad de significado**.

### 2.2 Cuándo usar Cards

**SÍ usar Card cuando:**

- Agrupa información **completa** con inicio y fin semántico (métrica + contexto, recomendación + CTA).
- El usuario debe **comparar** unidades paralelas (grid de métricas).
- El contenido puede **existir solo** arrastrado a otra pantalla sin perder sentido.
- Necesitas elevación para separar del background en dashboard o resultados.

**NO usar Card cuando:**

- Solo hay un bloque de texto + botón en pantalla completa (usar layout directo sobre background).
- Es una fila en lista (usar ListRow sobre background o surface plana).
- Es un campo de formulario (usar FormRow, no card por campo).
- Es cada pregunta del wizard (usar Section + respiración, no card por pregunta).
- El terapeuta necesita densidad máxima en tabla (filas, no cards).

### 2.3 Jerarquía visual (orden obligatorio)

Toda pantalla sigue este stack de arriba a abajo:

```
1. Context    — dónde estoy (breadcrumb, step, back)
2. Orientation — qué es esto (title + subtitle)
3. Guidance   — qué debo hacer (helper, gate, instrucción)
4. Content    — objeto principal de atención (FOCAL POINT)
5. Actions    — qué sigue (CTA primary + secondary)
6. Meta       — información secundaria (legal, timestamp)
```

**Focal point:** un solo elemento domina por viewport. En wizard = pregunta/gate actual. En dashboard terapeuta = tabla o gráfica principal.

### 2.4 Agrupación

| Método             | Uso                    | Token spacing                      |
| ------------------ | ---------------------- | ---------------------------------- |
| **Proximidad**     | Elementos relacionados | gap `space-2` a `space-4`          |
| **Sección**        | Bloques temáticos      | gap `space-8` a `space-12`         |
| **Surface**        | Grupo interactivo      | padding `space-4`–`space-6`        |
| **Card**           | Unidad autónoma        | padding `space-6`                  |
| **Divider**        | Separación sin card    | `border-neutral-200`               |
| **Overline label** | Subgrupo en wizard     | `text-overline` + `space-3` debajo |

**Regla:** nunca más de **3 niveles** de anidación visual (Background → Surface → Card). Si necesitas cuarto nivel, reestructura contenido.

### 2.5 Respiración visual (ritmo vertical)

Escala de respiración entre secciones principales:

| Contexto            | Entre bloques | Dentro bloque | Margen pantalla            |
| ------------------- | ------------- | ------------- | -------------------------- |
| Paciente wizard     | 32–48px       | 16–24px       | 16px mobile · 24px tablet+ |
| Paciente hub        | 24–32px       | 12–16px       | 16–24px                    |
| Terapeuta dashboard | 16–24px       | 8–12px        | 24–32px                    |
| Admin KB            | 16px          | 8px           | 24px                       |

**Regla paciente:** cuando dudes, **más aire**.  
**Regla terapeuta:** cuando dudes, **menos padding, más datos visibles** — nunca menos de `space-4` entre secciones.

### 2.6 Alineación

| Regla          | Especificación                                           |
| -------------- | -------------------------------------------------------- |
| Texto body     | Start (izquierda LTR) — nunca justificado                |
| Títulos        | Start — centrado solo en Auth y Empty State              |
| CTAs paciente  | Full-width mobile · end-aligned desktop opcional         |
| CTAs terapeuta | End-aligned en toolbars · start en forms                 |
| Métricas       | Número start o center en tile — consistente por pantalla |
| Iconos + texto | Icon leading, alineación óptica vertical center          |

### 2.7 Composición y equilibrio

- **Simetría calmada** en paciente (contenido centrado max-width 640px).
- **Asimetría funcional** en terapeuta (sidebar fijo + main fluido).
- **Peso visual:** 60% contenido · 30% whitespace · 10% acento color.
- **Repetición:** mismos gaps, mismos radius, mismos patrones de lista en toda la app.
- **Contraste:** jerarquía por tamaño tipográfico **antes** que por color. Color acentúa, no sustituye jerarquía.

### 2.8 Uso de color en composición

- Máximo **1 área de acento primary** por viewport.
- Máximo **1 CTA primary** por viewport.
- Secondary morado: acentos secundarios, gráficas, badges dosha — **nunca** CTA principal.
- Pro (índigo terapeuta): indicadores clínicos, badges restringidos — **nunca** portal paciente.

### 2.9 Cuándo dividir una pantalla

**Dividir en pasos/pantallas cuando:**

- Más de 8 decisiones del usuario (ver UX principles).
- Aparecen 2+ focal points competidores.
- Contenido clínico y wellness deben separarse por audiencia.
- Formulario supera 6 campos visibles sin scroll corto.

**NO dividir cuando:**

- División añade taps sin reducir carga cognitiva.
- Usuario necesita comparar opciones lado a lado.
- Es solo decoración de progreso sin reducción de contenido.

---

## 3. Layout language

Cada tipo de layout es un **contrato de composición**, no un wireframe.

### 3.1 Estructura común de layouts

```
┌ Shell (nav + safe areas) ─────────────────────────┐
│ ┌ Optional: Context bar (breadcrumb / step) ────┐ │
│ ├ Orientation (title + subtitle) ──────────────┤ │
│ ├ Guidance (opcional) ───────────────────────────┤ │
│ ├ Main (FOCAL) ──────────────────────────────────┤ │
│ ├ Secondary (opcional, collapsible) ─────────────┤ │
│ └ Actions (sticky opcional) ─────────────────────┘ │
└───────────────────────────────────────────────────┘
```

### 3.2 Dashboard (Terapeuta · Admin)

| Propiedad | Regla                                                                                      |
| --------- | ------------------------------------------------------------------------------------------ |
| Densidad  | Default o Compact                                                                          |
| Grid      | 12 columnas · gutter 24px                                                                  |
| Orden     | Filters/toolbar → KPI strip (3–4 métricas) → Primary widget (chart/table) → Secondary list |
| Cards     | Solo métricas y widgets — no envolver tabla entera                                         |
| Focal     | Una tabla o un chart principal                                                             |
| Sidebar   | Persistente ≥ lg · drawer < lg                                                             |
| Empty     | EmptyState pattern si KPI = 0                                                              |

### 3.3 Wizard (Paciente — evaluación)

| Propiedad | Regla                                                                 |
| --------- | --------------------------------------------------------------------- |
| Densidad  | Comfort                                                               |
| Max-width | 640px centrado                                                        |
| Orden     | Progress → Title → Subtitle → Gate (si aplica) → Content → Sticky CTA |
| Nav       | Back (secondary) · Next/Continue (primary sticky)                     |
| Progreso  | Siempre visible — no ocultar en scroll                                |
| Secciones | Una categoría por paso lógico — gate antes de chips                   |
| Prohibido | Sidebar · tabla · múltiples CTAs primary                              |

Ver [§7 Wizard language](#7-wizard-language).

### 3.4 Formulario (Perfil · Config · Admin)

| Propiedad  | Regla                                                           |
| ---------- | --------------------------------------------------------------- |
| Densidad   | Comfort (paciente) · Default (terapeuta) · Compact (admin)      |
| Patrón     | FormSection → FormRow → FormField                               |
| Agrupación | Secciones con title + optional description                      |
| Acciones   | Primary submit al final · sticky save bar si form > 2 viewports |
| Validación | Inline por campo · summary solo si > 3 errores                  |
| Prohibido  | Card por campo                                                  |

### 3.5 Resultados (Paciente wellness · Terapeuta clinical)

**Paciente (Wellness Results):**

| Propiedad | Regla                                                                      |
| --------- | -------------------------------------------------------------------------- |
| Orden     | Score summary → Areas overview → Recommendations → Next steps → Disclaimer |
| Lenguaje  | Solo tokens `audience.patient.*`                                           |
| Gráficas  | Score ring + bar por área — máximo 2 charts                                |
| CTA       | Una acción principal (“Ver recomendaciones” / “Agendar”)                   |

**Terapeuta (Clinical Results):**

| Propiedad | Regla                                                                     |
| --------- | ------------------------------------------------------------------------- |
| Orden     | Patient context → Clinical summary → Patterns (pro) → Pairs (pro) → Notes |
| Lenguaje  | Tokens `audience.therapist.*` + `audience.clinical.*`                     |
| Layout    | DetailTemplate · tabs si > 4 secciones                                    |
| Prohibido | Mostrar mismos componentes que paciente con datos extra ocultos           |

### 3.6 Timeline (Paciente historial)

| Propiedad   | Regla                                       |
| ----------- | ------------------------------------------- |
| Orientación | Vertical                                    |
| Orden       | Más reciente arriba                         |
| Item        | TimelineItem: fecha + tipo + resumen + link |
| Densidad    | Comfort                                     |
| Agrupación  | Por mes (overline)                          |
| Empty       | EmptyState “Aún no hay historial”           |

### 3.7 Analytics (Terapeuta · Admin)

| Propiedad   | Regla                                                    |
| ----------- | -------------------------------------------------------- |
| Grid        | 2/3 chart + 1/3 filters o KPIs                           |
| Charts      | Máximo 2 por viewport                                    |
| Tabla datos | Siempre disponible como alternativa accesible al chart   |
| Colores     | Solo tokens `chart-1..6`                                 |
| Pie chart   | Prohibido en paciente · admin solo con tabla alternativa |

### 3.8 Knowledge Base (Admin)

| Propiedad | Regla                                                    |
| --------- | -------------------------------------------------------- |
| Densidad  | Compact                                                  |
| Layout    | List + detail split ≥ xl · stack < xl                    |
| Orden     | Batch list → status badges → diff/review panel           |
| Acciones  | Destructivas en ConfirmationDialog                       |
| Estados   | Draft · Review · Published · Deprecated — Status pattern |

### 3.9 Configuración

| Propiedad | Regla                              |
| --------- | ---------------------------------- |
| Patrón    | Settings list (iOS Settings-like)  |
| Filas     | ListRow con chevron → sub-pantalla |
| Toggles   | Switch al final de fila            |
| Secciones | Grouped con overline               |

### 3.10 Perfil

| Propiedad | Regla                                         |
| --------- | --------------------------------------------- |
| Paciente  | ProfileCard top + Form sections               |
| Terapeuta | ProfileCard + credentials + preferences       |
| Avatar    | Editable · min 64px paciente · 48px terapeuta |

### 3.11 Landing (Marketing — fuera de app shell)

| Propiedad  | Regla                          |
| ---------- | ------------------------------ |
| Max-width  | 1280px                         |
| Hero       | Display + single CTA           |
| Secciones  | Alternancia background/surface |
| Tipografía | Plus Jakarta Sans únicamente   |

### 3.12 Login / Auth

| Propiedad | Regla                                                        |
| --------- | ------------------------------------------------------------ |
| Layout    | Centrado · max-width 480px                                   |
| Elementos | Logo · title · form mínimo · primary CTA · links secundarios |
| Prohibido | Sidebar · dashboard widgets · información clínica            |
| Densidad  | Comfort                                                      |

---

## 4. Density system

### 4.1 Tres modos

| Modo        | Factor | Portal                   |
| ----------- | ------ | ------------------------ |
| **Comfort** | 1.25×  | Paciente                 |
| **Default** | 1.00×  | Terapeuta                |
| **Compact** | 0.875× | Admin KB · tablas densas |

Aplicación: `computed = baseToken × densityFactor` para spacing, control heights, chip padding.

### 4.2 Tabla de tokens afectados

| Token               | Comfort  | Default                            | Compact           |
| ------------------- | -------- | ---------------------------------- | ----------------- |
| `--space-scale`     | ×1.25    | ×1                                 | ×0.875            |
| Button height MD    | 48px     | 40px                               | 36px              |
| Input height        | 48px     | 40px                               | 36px              |
| Chip min-height     | 44px     | 40px                               | 32px              |
| Body font           | 17px     | 15px                               | 14px              |
| Section gap         | 48px     | 32px                               | 24px              |
| Card padding        | 24px     | 20px                               | 16px              |
| Table row height    | —        | 44px                               | 36px              |
| Touch target mínimo | **44px** | 44px mobile · 36px desktop pointer | 36px desktop only |

### 4.3 Reglas por audiencia

| Audiencia | Modo default | Override permitido          |
| --------- | ------------ | --------------------------- |
| Paciente  | Comfort      | Nunca compact               |
| Terapeuta | Default      | Compact solo tablas desktop |
| Admin     | Compact      | Default en forms largos     |

### 4.4 Implementación conceptual

- Shell layout expone `data-density="comfort|default|compact"`.
- Componentes leen density del shell — **no** prop `compact` ad hoc por pantalla.
- Excepción documentada: DataTable terapeuta puede forzar Compact internamente.

---

## 5. Color semántico

Los componentes **nunca** consumen primitivos (`primary-300`) directamente. Consumen **roles semánticos** con audiencia.

### 5.1 Dimensiones del token de color

```
color.{audience}.{role}.{variant}
```

**Audiences:** `patient` · `therapist` · `clinical` · `system`  
**Roles:** `background` · `surface` · `text` · `border` · `action` · `feedback` · `chart` · `status`  
**Variants:** `default` · `subtle` · `strong` · `hover` · `pressed` · `disabled`

### 5.2 Mapa semántico — Paciente

| Rol              | Uso                    | Token                                           |
| ---------------- | ---------------------- | ----------------------------------------------- |
| Acción principal | CTA wizard             | `color.patient.action.primary` → primary-300    |
| Texto            | Body                   | `color.patient.text.primary` → neutral-800      |
| Fondo app        | Canvas                 | `color.patient.background.default` → neutral-50 |
| Selección        | Chip selected          | `color.patient.action.subtle` → primary-50      |
| Feedback éxito   | Completado evaluación  | `color.system.feedback.success`                 |
| Prohibido        | Cualquier dato clínico | —                                               |

### 5.3 Mapa semántico — Terapeuta

| Rol              | Uso                         | Token                                             |
| ---------------- | --------------------------- | ------------------------------------------------- |
| Acción principal | Guardar nota, exportar      | `color.therapist.action.primary` → primary-300    |
| Acento clínico   | Badges pattern, sección pro | `color.clinical.accent` → pro-600                 |
| Fondo            | Canvas                      | `color.therapist.background.default` → neutral-50 |
| Tabla header     | —                           | `color.therapist.surface.subtle` → neutral-100    |
| Texto secundario | Metadata                    | `color.therapist.text.secondary` → neutral-600    |

### 5.4 Mapa semántico — Sistema (feedback)

| Estado          | Background  | Text        | Icon        | Cuándo                                                     |
| --------------- | ----------- | ----------- | ----------- | ---------------------------------------------------------- |
| **Información** | info-50     | info-700    | info-500    | Tips, neutral guidance                                     |
| **Éxito**       | success-50  | success-700 | success-500 | Guardado, completado — **distinto visualmente de primary** |
| **Advertencia** | warning-50  | warning-700 | warning-500 | Cuota baja, datos incompletos                              |
| **Crítico**     | error-50    | error-700   | error-500   | Error blocking, fallo guardado                             |
| **Neutral**     | neutral-100 | neutral-800 | neutral-500 | Offline, estados informativos                              |

**Regla éxito vs primary:** success siempre incluye icono check. Primary nunca implica “completado con éxito” semánticamente.

### 5.5 Reglas de aplicación

1. Paciente **nunca** recibe tokens `clinical.*` ni `therapist.pro.*`.
2. Secondary morado = marca/wellness — **no** clínica.
3. Pro índigo = clínica terapeuta — **no** aparece en paciente.
4. Gráficas usan `chart-1..6` en orden fijo por dataset — no elegir color libremente.
5. Dark mode: cada semantic token tiene par `@dark` definido antes de activar (stub obligatorio).

### 5.6 Elevación vs borde (cerrado v1.1)

| Nivel | Tratamiento                    |
| ----- | ------------------------------ |
| 0     | Background plano               |
| 1     | Surface + border `neutral-200` |
| 2     | Surface + shadow-sm            |
| 3     | Surface + shadow-md (dropdown) |
| 4     | Surface + shadow-lg (modal)    |

**Prohibido:** border + shadow-md simultáneo excepto modales sobre overlay.

---

## 6. Patterns

Cada pattern es un **organismo composable** con reglas, no un ejemplo visual.

### 6.1 Wizard Pattern

Ver §7. Usado en: evaluación biomagnética, dosha, onboarding extendido.

### 6.2 Questionnaire Pattern

| Regla        | Especificación                                      |
| ------------ | --------------------------------------------------- |
| Estructura   | CategoryGate → GroupedChipGrid → Optional followups |
| Gate         | Obligatorio por categoría antes de chips            |
| Chips        | Máximo visible tras gate Sí · wrap fluido           |
| Selección    | Multi-select · no obligar completitud               |
| Copy         | Lenguaje experiencial — nunca enfermedad            |
| Persistencia | Autosave silencioso                                 |

### 6.3 Dashboard Pattern

Toolbar → MetricStrip (3–4) → PrimaryPanel → SecondaryList. Ver §3.2.

### 6.4 Timeline Pattern

Vertical · agrupación temporal · TimelineItem molecule · acción secundaria por item.

### 6.5 Cards Pattern

Usar según gramática §2.2. Variantes: Simple · Metric · Recommendation · Chart — **no inventar variantes nuevas sin DS review**.

### 6.6 Search Pattern

SearchInput en toolbar · debounce 300ms · resultados en ListRow · Empty “Sin resultados” con sugerencia de relajar query · keyboard `/` focus en terapeuta.

### 6.7 Empty Pattern

| Elemento    | Regla                                          |
| ----------- | ---------------------------------------------- |
| Ilustración | Set oficial 6 motivos — line art 2 colores max |
| Title       | Title size · empático                          |
| Body        | Body · sugerencia acción                       |
| CTA         | Uno · ghost o primary según contexto           |
| Prohibido   | Culpar al usuario · jerga técnica              |

### 6.8 Loading Pattern

| Contexto         | Tratamiento                             |
| ---------------- | --------------------------------------- |
| Pantalla inicial | Skeleton matching layout final          |
| Sección          | Skeleton partial                        |
| Acción button    | Spinner inline · width preserved        |
| Wizard step      | Skeleton chips grid                     |
| Prohibido        | Spinner fullscreen > 400ms sin skeleton |

### 6.9 Charts Pattern

Title + chart + legend + **tabla datos alternativa colapsable** (a11y). Máx 2 charts/viewport. Animación entrada única 400ms.

### 6.10 Recommendations Pattern

Lista RecommendationCard · prioridad visual por orden · icon leading · CTA ghost por item · no más de 5 visibles sin “Ver más”.

### 6.11 Evaluation Pattern

Combina Wizard + Questionnaire + Progress + StickyFooterCTA. Resumen final antes de submit opcional si > 20 señales.

### 6.12 History Pattern

Timeline de evaluaciones · filter por fecha · tap → Resultados.

### 6.13 Knowledge Pattern

Master-detail · Status badges · DiffPanel · acciones destructivas confirmadas · FileUpload para import.

### 6.14 Analytics Pattern

DateRange filter · KPI strip · chart + table mirror · export terapeuta.

### 6.15 Appointment Pattern (futuro)

Calendar strip + list · status chips · ConfirmationDialog cancel.

### 6.16 Review Pattern (futuro)

Rating stars + textarea opcional · submit single CTA · post-appointment trigger.

---

## 7. Wizard language

El wizard es el **corazón de Psicorei**. Este capítulo es normativo.

### 7.1 Anatomía

```
[Progress bar / Step indicator — sticky top]
[Section title — Display SM o Title]
[Section subtitle — Body LG muted]
[Category gate — si aplica]
[Instruction line — Body muted optional]
[Content area — FOCAL]
[Follow-up panel — collapsible, solo si chip con followup selected]
[Sticky footer — Back (ghost) + Continue (primary)]
```

### 7.2 Progreso

| Elemento       | Regla                                                               |
| -------------- | ------------------------------------------------------------------- |
| Representación | Barra continua preferida sobre dots numerados                       |
| Texto          | “Paso {n} de {total}” siempre visible — texto + aria                |
| Cálculo        | Pasos = secciones con gate · no contar gates como pasos extra       |
| Completitud    | Progreso avanza al **completar sección**, no al responder cada chip |
| aria           | `role="progressbar"` · `aria-valuenow` · `aria-valuetext`           |

### 7.3 Categorías (gates)

| Regla        | Especificación                                                  |
| ------------ | --------------------------------------------------------------- |
| Pregunta     | Una oración simple · Sí/No                                      |
| No           | Oculta chips · limpia respuestas de sección · permite Continuar |
| Sí           | Revela chips con fade 250ms                                     |
| Persistencia | Preferencia gate en sesión evaluación                           |
| a11y         | `role="radiogroup"` · `aria-labelledby`                         |

### 7.4 Preguntas y chips

| Regla                              | Especificación                                         |
| ---------------------------------- | ------------------------------------------------------ |
| Máximo chips visibles por subgrupo | 12 — si más, subdividir grupo                          |
| Lenguaje                           | Primera persona experiencial                           |
| Selección                          | Toggle · multi-select                                  |
| Followups                          | Panel inferior — no inline bajo cada chip              |
| Merged symptoms                    | Un chip → múltiples IDs backend — invisible al usuario |

### 7.5 CTAs

| Botón                     | Regla                                                  |
| ------------------------- | ------------------------------------------------------ |
| **Continuar / Siguiente** | Primary · sticky footer · full-width mobile            |
| **Anterior**              | Ghost u outline · nunca primary                        |
| **Finalizar**             | Primary · solo último paso · confirmación si 0 señales |
| **Guardar y salir**       | Ghost · header optional                                |

**Regla:** exactamente **1 primary** visible en footer.

### 7.6 Guardar (autosave)

| Evento      | Comportamiento                                                 |
| ----------- | -------------------------------------------------------------- |
| Toggle chip | Debounce 500ms → save                                          |
| Cambio gate | Save inmediato + clear si No                                   |
| Éxito       | Indicador “Guardado” discreto — Notification toast info 2s max |
| Error       | Banner crítico sticky + retry                                  |
| Offline     | Banner neutral + queue local (futuro)                          |

### 7.7 Errores

| Tipo       | Tratamiento                                                    |
| ---------- | -------------------------------------------------------------- |
| Red        | Banner + retry                                                 |
| Validación | Inline solo si gate requerido sin respuesta                    |
| Server 403 | Dialog + redirect                                              |
| Copy       | Empático · accionable · nunca código error visible al paciente |

### 7.8 Volver / Continuar

- **Anterior:** no pierde respuestas · no re-gatea si ya respondió Sí.
- **Continuar:** permitido sin seleccionar chips si gate = No o gate = Sí con 0 chips (validar UX copy).
- **Browser back:** comportamiento igual que Anterior.

### 7.9 Resumen (pre-submit)

Opcional cuando > 20 señales · lista agrupada por categoría · editar link por sección · no mostrar terminología clínica.

### 7.10 Animaciones wizard

| Transición        | Spec                                    |
| ----------------- | --------------------------------------- |
| Step change       | Fade + translateY(8px) 250ms ease-enter |
| Gate reveal chips | Fade height 250ms                       |
| Reduced motion    | Fade only 150ms                         |
| Prohibido         | Slide horizontal largo · bounce         |

---

## 8. Notification system

Sistema unificado **Psicorei Notifications (PN-1)** — un modelo, siete presentaciones.

### 8.1 Modelo conceptual

```
Notification {
  id, variant, priority, audience, title, body,
  action?, dismissible, duration, placement, persist
}
```

### 8.2 Presentaciones y cuándo usar

| Presentación       | Cuándo SÍ                                               | Cuándo NO                                 | Duración              | Prioridad   |
| ------------------ | ------------------------------------------------------- | ----------------------------------------- | --------------------- | ----------- |
| **Toast**          | Confirmación no blocking (“Guardado”, “Copiado”)        | Errores críticos · preguntas              | 2–4s auto             | Low         |
| **Snackbar**       | Acción reversible (“Deshacer”, “Reintentar”)            | Info pura sin acción                      | 4–6s o action         | Medium      |
| **Banner**         | Estado persistente sesión (offline, quota, maintenance) | Confirmaciones puntual                    | Persistente           | Medium–High |
| **Alert (inline)** | Error/ warning contextual en formulario o sección       | Toast duplicado                           | Persistente hasta fix | Medium      |
| **Dialog**         | Decisión requerida · confirmación destructiva           | Info simple                               | Modal hasta acción    | High        |
| **Modal**          | Contenido foco (edit detail, multi-step corto)          | Confirmaciones de una línea — usar Dialog | Hasta dismiss         | High        |
| **Bottom Sheet**   | Opciones mobile · filtros · acciones contextuales       | Desktop primary flow · wizard             | Hasta dismiss         | Medium      |

### 8.3 Matriz de decisión rápida

```
¿Blocking?
  Sí → ¿Destructivo? → ConfirmationDialog
       → ¿Contenido extenso? → Modal
       → ¿Mobile actions? → Bottom Sheet
  No → ¿Persistente en sesión? → Banner
       → ¿Acción reversible? → Snackbar
       → ¿Confirmación puntual? → Toast
       → ¿Error en contexto form? → Alert inline
```

### 8.4 Reglas globales

- Máximo **1 Banner** visible.
- Máximo **3 Toasts** apilados.
- Dialog **nunca** para autosave success.
- Paciente: copy en lenguaje plain · terapeuta: puede incluir IDs técnicos en snackbar admin.
- `aria-live="polite"` toast/snackbar · `aria-live="assertive"` banner crítico.

### 8.5 Prohibiciones

- Toast stack > 3.
- Dialog sobre Dialog (usar replace).
- Banner + Dialog mismo mensaje.
- Snackbar con info crítica de salud — usar Banner + Dialog.

---

## 9. Motion language

### 9.1 Principios (Psicorei Motion)

1. **Purpose** — motion explica cambio de estado, no decora.
2. **Restraint** — una animación focal por transición.
3. **Naturalness** — ease-enter/out · nunca linear excepto spinners.
4. **Hierarchy** — contenido principal entra primero · chrome después (stagger 50ms max).
5. **Accessibility** — prefers-reduced-motion honrado siempre.

### 9.2 Tokens

| Token            | Value                             | Uso                 |
| ---------------- | --------------------------------- | ------------------- |
| duration-instant | 100ms                             | Pressed state       |
| duration-fast    | 150ms                             | Tooltip, fade       |
| duration-normal  | 250ms                             | Step change, dialog |
| duration-slow    | 400ms                             | Chart enter         |
| ease-default     | cubic-bezier(0.4, 0, 0.2, 1)      | General             |
| ease-enter       | cubic-bezier(0, 0, 0.2, 1)        | Entrada             |
| ease-exit        | cubic-bezier(0.4, 0, 1, 1)        | Salida              |
| ease-spring      | cubic-bezier(0.34, 1.56, 0.64, 1) | Chip select only    |

### 9.3 Velocity & mass (metáfora)

| Elemento     | Mass   | Velocity     |
| ------------ | ------ | ------------ |
| Button press | Light  | Fast 100ms   |
| Card appear  | Medium | Normal 250ms |
| Dialog       | Heavy  | Normal 250ms |
| Page step    | Medium | Normal 250ms |
| Chart        | Heavy  | Slow 400ms   |

### 9.4 Microinteracciones por componente

| Componente | Hover           | Press            | Enter               | Reduced   |
| ---------- | --------------- | ---------------- | ------------------- | --------- |
| Button     | tint 150ms      | scale 0.98 100ms | —                   | no scale  |
| Chip       | border 150ms    | —                | bg 200ms            | bg only   |
| Card       | shadow-xs 150ms | —                | fadeUp 250ms        | fade only |
| Dialog     | —               | —                | overlay+scale 250ms | fade only |
| ListRow    | bg subtle 150ms | —                | —                   | —         |

### 9.5 Motion accessibility

```text
@media (prefers-reduced-motion: reduce):
  - Eliminar translate, scale, spring
  - Mantener opacity fade ≤ 150ms
  - Spinners: opcional static text "Cargando"
```

Hook `useReducedMotion` obligatorio en wizard, dialog, charts.

---

## 10. Accessibility specification

Baseline: **WCAG 2.2 Level AA**. Componentes críticos AAA donde se indica.

### 10.1 Buttons

| Criterio      | Especificación                                            |
| ------------- | --------------------------------------------------------- |
| Keyboard      | Enter/Space activa · tab order lógico                     |
| Focus         | `:focus-visible` ring 2px primary 40% · offset 2px        |
| Screen reader | Texto visible o `aria-label` · loading=`aria-busy="true"` |
| Contraste     | Primary + text ≥ 4.5:1 · verificar peso 600               |
| Touch         | ≥ 44px comfort · ≥ 36px compact desktop                   |

### 10.2 Inputs

| Criterio | Especificación                                         |
| -------- | ------------------------------------------------------ |
| Label    | `<label htmlFor>` obligatorio · nunca solo placeholder |
| Error    | `aria-invalid` · `aria-describedby` → helper error     |
| Keyboard | Tab · arrow en select                                  |
| Focus    | Ring visible · no outline:none sin reemplazo           |

### 10.3 Cards

| Criterio         | Especificación                              |
| ---------------- | ------------------------------------------- |
| Interactive card | `role="button"` o link wrap · tab focusable |
| Static           | Semántica heading para título               |
| Contraste        | Texto body AA sobre surface                 |

### 10.4 Wizard

| Criterio    | Especificación                                |
| ----------- | --------------------------------------------- |
| Progress    | `role="progressbar"` + valuetext              |
| Gate        | radiogroup                                    |
| Chips       | `aria-pressed` · arrow keys optional en grupo |
| Step change | `aria-live="polite"` anuncio paso             |
| Autosave    | live region discreta · no interrumpir         |

### 10.5 Timeline

| Criterio  | Especificación                   |
| --------- | -------------------------------- |
| Structure | `<ol>` o `role="list"`           |
| Items     | heading + time `<time datetime>` |
| Keyboard  | Links focusables                 |

### 10.6 Charts

| Criterio      | Especificación                            |
| ------------- | ----------------------------------------- |
| Alternativa   | Tabla datos siempre disponible            |
| Color         | No solo color — patterns/text labels      |
| Screen reader | Summary text + link "Ver datos tabulares" |
| Motion        | Reduced → no animate                      |

### 10.7 Sidebar

| Criterio | Especificación                 |
| -------- | ------------------------------ |
| Nav      | `<nav aria-label="Principal">` |
| Current  | `aria-current="page"`          |
| Collapse | `aria-expanded` en toggle      |
| Keyboard | Arrow nav optional · skip link |

### 10.8 Navbar

| Criterio    | Especificación            |
| ----------- | ------------------------- |
| Landmarks   | `<header>`                |
| Mobile menu | focus trap cuando abierto |

### 10.9 Bottom Navigation

| Criterio | Especificación                 |
| -------- | ------------------------------ |
| Items    | 3–5 · `aria-current` en activo |
| Touch    | 44px min height + safe area    |
| Labels   | Siempre visible — no icon-only |

### 10.10 Modals / Dialog

| Criterio     | Especificación                                            |
| ------------ | --------------------------------------------------------- |
| Focus trap   | Tab cicla dentro                                          |
| Escape       | Cierra                                                    |
| aria         | `role="dialog"` · `aria-modal="true"` · `aria-labelledby` |
| Return focus | Al trigger al cerrar                                      |

### 10.11 Tables

| Criterio   | Especificación                    |
| ---------- | --------------------------------- |
| Header     | `<th scope="col">`                |
| Sort       | `aria-sort`                       |
| Responsive | Cards en mobile con mismos labels |

### 10.12 Badges / Status

| Criterio | Especificación              |
| -------- | --------------------------- |
| Color    | Icon + text — no solo color |
| SR       | Texto completo en badge     |

### 10.13 Progress

| Criterio | Especificación           |
| -------- | ------------------------ |
| aria     | progressbar + valuetext  |
| Ring     | Texto central legible AA |

### 10.14 Tooltip

| Criterio      | Especificación                                          |
| ------------- | ------------------------------------------------------- |
| Hover + focus | Ambos muestran                                          |
| Keyboard      | Esc dismiss                                             |
| SR            | Contenido en `aria-describedby` — no solo tooltip hover |

### 10.15 Matriz contraste obligatoria (CI gate)

Verificar por **componente × estado**: default, hover, disabled, selected, error.

Pares críticos P0: body on background · body on surface · primary button · success banner · warning caption 12px (usar 13px min si falla).

---

## 11. UX principles

Principios oficiales Psicorei — **normativos** para producto y diseño.

### Bienestar y audiencia

1. **Nunca mostrar información clínica al paciente** — enfermedades, microorganismos, pares, diagnósticos.
2. **Priorizar bienestar sobre diagnóstico** — lenguaje experiencial siempre.
3. **El paciente es una persona, no un caso clínico** — copy respetuoso y plain language.
4. **El terapeuta recibe profundidad; el paciente recibe claridad** — proyecciones separadas, no filtros.
5. **Un wizard no es un formulario médico** — es una conversación guiada.

### Carga cognitiva

6. **Nunca más de una decisión importante por pantalla.**
7. **Nunca más de 8 ítems de decisión visibles** sin agrupación (chips, opciones).
8. **Un focal point por viewport.**
9. **Progressive disclosure** — gates antes de listas largas.
10. **Defaults inteligentes** — no obligar completitud en chips.

### Acciones y navegación

11. **Siempre un CTA principal claro.**
12. **Nunca dos CTAs primary en el mismo viewport.**
13. **Siempre indicar el siguiente paso** — copy o progreso visible.
14. **Permitir retroceder sin perder trabajo.**
15. **Autosave silencioso** — el usuario no debe temer cerrar.

### Confianza y transparencia

16. **Disclaimer visible en resultados** — no sustituto médico.
17. **Explicar qué pasa con los datos** — especialmente evaluación.
18. **Mostrar progreso honesto** — no barra al 90% en paso 1.
19. **Errores en lenguaje humano** — qué pasó + qué hacer.

### Visual y consistencia

20. **Respiración antes que densidad** en paciente.
21. **Consistencia de patrón sobre novedad visual.**
22. **Color acentúa; tipografía estructura.**
23. **Empty states invitan, no culpan.**

### Terapeuta y admin

24. **Densidad funcional sin sacrificar legibilidad.**
25. **Toda acción destructiva requiere confirmación.**
26. **Datos clínicos visualmente distintos** (token pro) del wellness.
27. **Export y audit siempre accesibles** al terapeuta autorizado.

### Accesibilidad e inclusión

28. **Diseñar keyboard-first; pointer-second.**
29. **Touch targets mínimos en mobile — sin excepción en paciente.**
30. **Motion opcional — reduced motion respetado.**
31. **Gráficas tienen alternativa tabular.**

### Contenido

32. **Español claro — lectura nivel ~8 años en paciente.**
33. **Un concepto por frase en preguntas wizard.**
34. **Evitar negación doble en preguntas Sí/No.**

### Producto y negocio

35. **Quota visible antes de bloquear** — banner warning antes de error.
36. **Upsell empático, no agresivo.**
37. **Reviews opcionales post-flujo completado — nunca interrumpir wizard.**

### Evolución

38. **Todo patrón nuevo pasa por DS review antes de ship.**
39. **Tokens semánticos antes que valores hardcoded.**
40. **Si un componente se usa en 3+ lugares, sube a pattern oficial.**

---

## 12. Design QA checklist

**Obligatoria antes de merge de cualquier pantalla o feature UI.**

### Componentes y sistema

- [ ] Usa **solo** componentes/patterns oficiales del DS v1.1
- [ ] No hay valores hardcoded de color, spacing, radius, shadow
- [ ] Densidad correcta para portal (comfort/default/compact)
- [ ] Tokens semánticos correctos para audiencia (no clinical en paciente)

### Gramática y layout

- [ ] Respeta jerarquía Context → Orientation → Guidance → Content → Actions
- [ ] Un solo focal point por viewport
- [ ] Cards usadas solo según reglas §2.2
- [ ] Máximo 3 niveles de anidación visual
- [ ] Layout type correcto (wizard/dashboard/form/etc.)

### Acciones

- [ ] Exactamente **1 CTA primary** visible
- [ ] Siguiente paso evidente (copy o progreso)
- [ ] Acciones destructivas con ConfirmationDialog

### Accesibilidad

- [ ] Contraste AA verificado en estados críticos
- [ ] Focus visible en todos los interactives
- [ ] Labels en todos los inputs
- [ ] aria correcto en wizard/gates/chips
- [ ] Touch targets ≥ 44px en paciente mobile
- [ ] `prefers-reduced-motion` respetado
- [ ] Gráficas tienen alternativa tabular

### Estados

- [ ] Loading: skeleton apropiado (no spinner infinito)
- [ ] Empty state con copy empático + CTA si aplica
- [ ] Error state con acción de recovery
- [ ] Offline considerado si aplica
- [ ] Success feedback vía Notification system (no ad hoc)

### Responsive

- [ ] Mobile first verificado
- [ ] Bottom nav / sidebar según portal
- [ ] Tablas → cards en mobile terapeuta
- [ ] Safe areas respetadas

### Motion

- [ ] Animaciones usan tokens duration/ease
- [ ] Máximo una animación focal por transición
- [ ] Reduced motion variant definida

### Contenido y dominio

- [ ] Paciente: sin terminología clínica
- [ ] Disclaimer presente en resultados si aplica
- [ ] Copy plain language en wizard

### Consistencia

- [ ] Tipografía solo Plus Jakarta Sans en app
- [ ] Iconos Lucide outline del set curado
- [ ] Spacing del ritmo vertical correcto

**Aprobación:** Design + Engineering sign-off. Sin checklist completa = no merge.

---

## 13. Governance

### 13.1 Versionado del DS

- **v1.x** — additive (tokens, patterns nuevos)
- **v2.0** — breaking (cambio gramática, remoción patterns)

### 13.2 Proceso de cambio

1. RFC en `docs/design-system/rfcs/`
2. Review Design + Engineering
3. Actualizar este documento
4. Actualizar Storybook
5. Codemod si breaking

### 13.3 Definition of Done — componente DS

- Variantes documentadas
- Estados: default, hover, focus, disabled, loading, error
- Densities: comfort, default, compact
- Dark token stub
- a11y notes
- Do / Don't
- QA checklist passed

### 13.4 Icon set curado (40 iconos v1.1)

Navegación: Home, ClipboardList, User, Settings, Calendar  
Acciones: Plus, ChevronRight, ChevronLeft, X, Check, Search  
Estado: AlertCircle, CheckCircle, Info, Loader2, CloudOff  
Wellness: Heart, Moon, Sun, Droplets, Wind, Brain  
Terapeuta: Users, FileText, BarChart3, Filter, Download  
Sin iconos fuera de este set sin aprobación.

### 13.5 Brand assets (pendiente implementación)

- Logo clear space = 1× altura logo
- Min size digital = 24px height
- Sobre primary: versión blanca/monocroma únicamente

---

## Apéndice A — Tokens heredados v1.0 (referencia rápida)

Escalas completas primary, secondary, neutral, semantic, chart — ver v1.0 spec. v1.1 **añade** `pro-*` clinical y semantic audience layers como capa de consumo obligatoria.

## Apéndice B — Relación con arquitectura

Este documento es autoridad de **presentación**. No modifica arquitectura FE, dominio, ni inferencia. La separación WellnessReport / ClinicalReport del dominio **debe reflejarse** en layouts §3.5 y tokens §5.

---

**Psicorei Design System v1.1 — Documento cerrado para implementación.**  
Próximo paso autorizado: tokens JSON + atoms foundation (Text, Button, Surface, Chip, Stack) + Storybook — **no pantallas de producto**.
