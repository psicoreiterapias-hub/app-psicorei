# Component Guidelines

Rules for building and extending Psicorei UI components under Atomic Design.

## Atomic Design layers

```
Tokens → Atoms → Molecules → Organisms → Templates → Pages
```

**Sprint 0 (done):** Atoms only  
**Sprint 1 (next):** Molecules — do not implement until quality gates are green

## Atom contract

Every atom must:

1. **Use tokens** — colors, spacing, radius, motion from generated CSS variables
2. **Use CVA** — all visual variants in `*.variants.ts`
3. **Be accessible** — correct roles, labels, keyboard support, focus rings
4. **Be headless-ready** — extract interaction logic to `use*` hooks when non-trivial
5. **Export from barrel** — `src/design-system/components/atoms/index.ts`

### Props pattern

```tsx
export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, ButtonVariants {
  loading?: boolean;
}
```

Resolve HTML attribute conflicts with `Omit<..., "color">` when CVA defines overlapping keys.

### Forbidden in atoms

- Hardcoded hex/rgb/hsl colors
- Inline `style` props
- Importing from `src/app/`, `src/components/evaluation/`, or API routes
- Duplicating an existing atom under a different name

## Storybook requirements

Each atom requires a `*.stories.tsx` with:

| Story    | Purpose                                     |
| -------- | ------------------------------------------- |
| Default  | Primary use case                            |
| Variants | All CVA variant combinations                |
| States   | disabled, loading, selected, error          |
| Do/Don't | Document misuse (MDX or story descriptions) |

Validate with Storybook globals:

- Audience, Density, Mode, Motion toolbars
- Viewport addon (375 / 768 / 1280)
- a11y addon in **error** mode

Tag interaction stories with `tags: ['test']` for test-runner.

## Testing requirements

| Test type       | File              | Tool                        |
| --------------- | ----------------- | --------------------------- |
| Unit / behavior | `*.test.tsx`      | Vitest + Testing Library    |
| Accessibility   | `*.a11y.test.tsx` | vitest-axe                  |
| Visual          | Chromatic         | Storybook snapshots         |
| Interaction     | test-runner       | Playwright + axe-playwright |

Minimum coverage thresholds (Sprint 0 baseline): 20% lines/functions on `components/` and `hooks/` — target 80% in Sprint 1.

## Adding a new atom (checklist)

- [ ] Variants in `*.variants.ts` using token classes only
- [ ] Component file with `forwardRef` + `displayName`
- [ ] Barrel export updated
- [ ] Stories with QA matrix dimensions
- [ ] Unit test + a11y test
- [ ] No ESLint `psicorei/*` violations
- [ ] Entry in component library spec (if new entity)

## Duplicate detection

Before creating a component, search:

```bash
rg "export (const|function)" src/design-system/components/
```

If functionality overlaps an existing atom, extend the atom via variants — do not fork.

## Molecules (Sprint 1 preview)

Molecules compose atoms only. Examples: `FormField`, `Input`, `Alert`, `EmptyState`.

Do not start molecules until:

- CI pipeline green on `main`
- Chromatic baseline published
- Atom Storybook coverage ≥80%

See [docs/PSICOREI_COMPONENT_LIBRARY.md](./docs/PSICOREI_COMPONENT_LIBRARY.md) for full API contracts.
