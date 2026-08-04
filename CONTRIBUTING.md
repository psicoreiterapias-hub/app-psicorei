# Contributing to Psicorei

Thank you for contributing. This repository enforces quality gates on every change — local hooks and CI must pass before merge.

## Prerequisites

- Node.js 22+
- npm 10+

```bash
npm ci
```

`postinstall` regenerates design tokens. Husky hooks install via `prepare`.

## Workflow

1. Create a branch from `main` / `develop`
2. Make focused changes (one concern per PR)
3. Run quality checks locally:

```bash
npm run lint
npm run format:check
npm run typecheck:design-system
npm run test
npm run build-storybook
```

4. Open a Pull Request — the PR template checklist is mandatory

## Git hooks

| Hook           | Actions                                                              |
| -------------- | -------------------------------------------------------------------- |
| **pre-commit** | lint-staged: ESLint fix, Prettier, DS typecheck when DS files change |
| **pre-push**   | unit tests, DS typecheck, Storybook build                            |

## Design System changes

All UI primitives live in `src/design-system/`. Read [COMPONENT_GUIDELINES.md](./COMPONENT_GUIDELINES.md) before adding or modifying atoms.

**Never edit** `src/design-system/tokens/generated/` — run `npm run tokens:build`.

## Scope boundaries (Sprint 0 → Sprint 1)

- Sprint 0 closed: tokens, theme, providers, atoms, Storybook, quality infra
- Sprint 1 starts: molecules, expanded Storybook coverage, evaluation UI migration
- Do **not** modify Inference Engine or Knowledge Base without explicit approval

## Commits

Use clear, imperative messages focused on _why_:

```
fix(button): prevent double submit while loading
docs: add Storybook QA matrix for density variants
```

## Getting help

- Architecture: [ARCHITECTURE.md](./ARCHITECTURE.md)
- Code style: [CODE_STYLE.md](./CODE_STYLE.md)
- Design System: [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md)
