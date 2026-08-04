# Fase 5 — Migración wizard biomagnético

**Estado:** Implementado

## Cambios

### Rutas nuevas (PatientAppShell)

| Ruta                                         | Componente                     |
| -------------------------------------------- | ------------------------------ |
| `/app/evaluation/biomagnetic`                | Disclaimer (i18n + DS)         |
| `/app/evaluation/biomagnetic/start`          | `EvaluationStartPage`          |
| `/app/evaluation/biomagnetic/[id]`           | `EvaluationWizard`             |
| `/app/evaluation/biomagnetic/[id]/resultado` | Redirect → `/app/results/[id]` |

### Redirects legacy

Middleware + páginas `/evaluacion/*` redirigen automáticamente:

| Legacy                       | Nuevo                               |
| ---------------------------- | ----------------------------------- |
| `/evaluacion`                | `/app/evaluation/biomagnetic/start` |
| `/evaluacion/[id]`           | `/app/evaluation/biomagnetic/[id]`  |
| `/evaluacion/[id]/resultado` | `/app/results/[id]`                 |

Constantes en `src/config/routes.ts` → `BIOMagnetic_EVAL_ROUTES`.

### UX AppShell

- Wizard activo: **sin bottom nav** (`showBottomNav={false}`)
- Back desde wizard → disclaimer biomagnético
- Resultados unificados en `/app/results/[id]` (DS wellness)

### Componentes reutilizados

- `src/components/evaluation/*` — sin cambios de lógica, rutas parametrizadas
- API `/api/evaluations/*` — sin cambios

## Flujo paciente

```
/app/evaluation (hub)
  → /app/evaluation/biomagnetic (disclaimer)
  → /app/evaluation/biomagnetic/start (iniciar/continuar)
  → /app/evaluation/biomagnetic/[id] (wizard)
  → /app/results/[id] (resultados wellness)
```

## Pendiente (Fase 6+)

- i18n en componentes evaluation (strings hardcoded ES)
- WizardProgress / WizardFooter del Design System
- Integrar Dosha wizard
