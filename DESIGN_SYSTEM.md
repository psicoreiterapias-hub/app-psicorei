# Design System

Psicorei Design System v1.2 — implementation guide for contributors.

## Canonical documentation

| Document                                     | Location                                                                     |
| -------------------------------------------- | ---------------------------------------------------------------------------- |
| Master spec (grammar, density, motion, WCAG) | [docs/PSICOREI_DESIGN_SYSTEM_v1.1.md](./docs/PSICOREI_DESIGN_SYSTEM_v1.1.md) |
| Component library contracts (175 entities)   | [docs/PSICOREI_COMPONENT_LIBRARY.md](./docs/PSICOREI_COMPONENT_LIBRARY.md)   |
| Implementation README                        | [src/design-system/README.md](./src/design-system/README.md)                 |

## Token usage

**Source of truth:** `src/design-system/tokens/json/`

**Generated outputs:** `src/design-system/tokens/generated/` (never edit manually)

```css
/* CSS */
color: var(--ps-semantic-text-primary);
padding: var(--ps-spacing-4);
```

```tsx
/* Tailwind (token-backed arbitrary values) */
className = "text-[color:var(--ps-semantic-text-primary)]";
```

## Theme dimensions

| Dimension | Values                        | Applied via            |
| --------- | ----------------------------- | ---------------------- |
| Audience  | patient, therapist, admin     | `data-audience`        |
| Density   | comfortable, default, compact | `data-density` + scale |
| Mode      | light, dark                   | `data-theme` + `.dark` |
| Motion    | normal, reduced               | `data-motion`          |
| Contrast  | normal, high                  | `data-contrast`        |

Use Storybook toolbar globals to validate all dimensions per component.

## Atomic Design (Sprint 0 scope)

Implemented: **Atoms** (19 components)

Sprint 1: **Molecules** (FormField, Input, Alert, EmptyState, WizardProgress, …)

## Enforcement

Custom ESLint rules in `tools/eslint-plugin-psicorei/`:

- `no-hardcoded-colors`
- `no-hardcoded-spacing`
- `no-inline-styles`
- `no-magic-numbers`
- `prefer-composition`

## Storybook QA matrix

Every atom story must be validated against:

1. Accessibility (axe, error mode)
2. Responsive (mobile / tablet / desktop)
3. Dark theme
4. Motion (default / reduced)
5. Density (comfortable / default / compact)
6. Audience (patient / therapist / admin)

Reference: `src/design-system/test/storybook-qa.ts`

## Commands

```bash
npm run tokens:build    # Regenerate token artifacts
npm run storybook       # Visual catalog :6006
npm run build-storybook # Static export for CI
npm run test:visual     # Chromatic (requires token)
```
