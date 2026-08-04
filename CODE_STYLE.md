# Code Style

Official formatting and lint rules for Psicorei.

## Prettier

Configuration: [`.prettierrc`](./.prettierrc)

| Option        | Value |
| ------------- | ----- |
| semi          | true  |
| singleQuote   | false |
| trailingComma | es5   |
| printWidth    | 88    |
| endOfLine     | lf    |

```bash
npm run format        # write
npm run format:check  # CI check
```

## ESLint

Flat config: [`eslint.config.mjs`](./eslint.config.mjs)

### Standard rules

- **Import order** — `eslint-plugin-simple-import-sort` (auto-fixable)
- **Unused imports/vars** — `@typescript-eslint/no-unused-vars` (prefix `_` to ignore)
- **Type imports** — `consistent-type-imports` + `verbatimModuleSyntax`
- **Complexity** — max 12
- **Max depth** — 4
- **Max lines** — 300 per file (warn), 120 per function (warn)

### Design System rules (`psicorei/*`)

Applied to `src/design-system/components/` and `providers/`:

| Rule                   | Severity | Description                        |
| ---------------------- | -------- | ---------------------------------- |
| `no-hardcoded-colors`  | error    | No hex/rgb/hsl — use `var(--ps-*)` |
| `no-hardcoded-spacing` | error    | No raw px/rem — use spacing tokens |
| `no-inline-styles`     | error    | No `style={{}}` in DS code         |
| `no-magic-numbers`     | warn     | Literals except 0, 1, -1           |
| `prefer-composition`   | warn     | Components >120 lines              |

Exempt: `*.stories.*`, `*.test.*`, `scripts/`, `.storybook/`

```bash
npm run lint      # check
npm run lint:fix  # auto-fix
```

## TypeScript

Root [`tsconfig.json`](./tsconfig.json):

| Flag                       | Enabled |
| -------------------------- | ------- |
| strict                     | ✓       |
| noImplicitAny              | ✓       |
| exactOptionalPropertyTypes | ✓       |
| noUncheckedIndexedAccess   | ✓       |
| isolatedModules            | ✓       |
| verbatimModuleSyntax       | ✓       |

Design System CI gate:

```bash
npm run typecheck:design-system
```

## Naming conventions

| Item       | Convention                      | Example                |
| ---------- | ------------------------------- | ---------------------- |
| Components | PascalCase                      | `Button.tsx`           |
| Hooks      | camelCase, `use` prefix         | `useButton.ts`         |
| Variants   | `*.variants.ts`                 | `button.variants.ts`   |
| Stories    | `*.stories.tsx`                 | `Button.stories.tsx`   |
| Tests      | `*.test.tsx`, `*.a11y.test.tsx` | `Button.a11y.test.tsx` |
| CSS tokens | `--ps-*`                        | `--ps-spacing-4`       |

## File organization

```
component-name/
├── ComponentName.tsx
├── component-name.variants.ts   # or ComponentName.variants.ts matching existing
├── useComponentName.ts          # headless logic when needed
├── index.ts
├── ComponentName.stories.tsx
└── ComponentName.test.tsx
```

Match naming already present in sibling components when adding files.

## Comments

Prefer self-documenting code. Comment only non-obvious business logic or token/math rationale.
