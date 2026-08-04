# Architecture

Psicorei is a Next.js 15 wellness SaaS with two portals (Patient / Therapist) sharing one Design System and one inference-backed questionnaire engine.

## Layered structure

```
src/
├── app/                    # Next.js App Router (routes, API, layouts)
├── components/             # Feature UI (evaluation wizard, etc.)
├── design-system/          # Tokens, theme, providers, atoms (+ molecules Sprint 1)
├── lib/                    # Domain logic (questionnaire-engine, knowledge-importer)
└── ...
```

### Dependency rules

| Layer     | May import               | Must not import                 |
| --------- | ------------------------ | ------------------------------- |
| Atoms     | tokens, utilities, hooks | features, organisms, app routes |
| Molecules | atoms, tokens            | feature screens, API routes     |
| Features  | design-system, lib       | —                               |
| lib       | zod, supabase types      | React components                |

## Design System pipeline

```
tokens/json/  →  scripts/build-tokens.ts  →  tokens/generated/
                                              ├── variables.css
                                              ├── tailwind-theme.css
                                              ├── mui-palette.ts
                                              └── storybook-theme.ts
```

Runtime dimensions (`audience`, `density`, `motion`, `mode`, …) are applied via `DesignSystemProvider` data attributes and CSS.

## Quality infrastructure

```
Developer → Husky (pre-commit/pre-push) → lint-staged
                ↓
         GitHub Actions CI
                ├── ESLint + Prettier
                ├── typecheck:design-system
                ├── Vitest + axe + coverage
                ├── Storybook build + test-runner
                ├── Chromatic visual regression
                └── Next.js production build
```

## Key subsystems (unchanged in Sprint 0)

- **Questionnaire Engine** — `src/lib/questionnaire-engine/`
- **Inference Engine** — `src/lib/inference-engine/` (pattern matching, `ie-1.0.0`)
- **Knowledge Base import** — `src/lib/knowledge-importer/`
- **Evaluation UI** — `src/components/evaluation/` (migration to DS planned Sprint 1)

## TypeScript strategy

- Root `tsconfig.json`: strict flags enabled project-wide
- `tsconfig.design-system.json`: CI gate for design-system + Storybook (Sprint 0 focus)
- Full-project `npm run typecheck` will be enforced once legacy modules are migrated

## Environments

| Variable                        | Purpose                       |
| ------------------------------- | ----------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Supabase project              |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client auth                   |
| `CHROMATIC_PROJECT_TOKEN`       | Visual regression (CI secret) |
| `INFERENCE_ENGINE_ENABLED`      | Bypass ICE gate for local IE  |

See `.env.example` for the full list.
