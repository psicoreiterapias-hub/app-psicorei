# Sprint 0 — Quality Infrastructure Report

**Date:** 2026-07-26  
**Status:** Infrastructure closed — ready for Sprint 1  
**Scope:** Quality gates only (no new features, screens, or molecules)

---

## 1. Files created

### ESLint

| File                                                         | Purpose                                              |
| ------------------------------------------------------------ | ---------------------------------------------------- |
| `eslint.config.mjs`                                          | Flat config — strict TypeScript + Next.js + Prettier |
| `tools/eslint-plugin-psicorei/index.js`                      | Local plugin entry                                   |
| `tools/eslint-plugin-psicorei/rules/no-hardcoded-colors.js`  | Token enforcement                                    |
| `tools/eslint-plugin-psicorei/rules/no-hardcoded-spacing.js` | Spacing token enforcement                            |
| `tools/eslint-plugin-psicorei/rules/no-inline-styles.js`     | Ban inline styles in DS                              |
| `tools/eslint-plugin-psicorei/rules/no-magic-numbers.js`     | Magic number guard                                   |
| `tools/eslint-plugin-psicorei/rules/prefer-composition.js`   | Component size guard                                 |

### TypeScript

| File                          | Purpose                        |
| ----------------------------- | ------------------------------ |
| `tsconfig.json`               | Updated with strict flags      |
| `tsconfig.design-system.json` | CI gate scope (DS + Storybook) |

### Prettier & Git hooks

| File                     | Purpose                            |
| ------------------------ | ---------------------------------- |
| `.prettierrc`            | Official formatting                |
| `.prettierignore`        | Ignore generated/build output      |
| `lint-staged.config.mjs` | Staged file pipeline               |
| `.husky/pre-commit`      | lint-staged                        |
| `.husky/pre-push`        | test + typecheck + storybook build |

### Testing

| File                                                             | Purpose                      |
| ---------------------------------------------------------------- | ---------------------------- |
| `src/design-system/test/a11y-utils.ts`                           | axe helper                   |
| `src/design-system/test/storybook-qa.ts`                         | QA matrix definition         |
| `src/design-system/components/atoms/button/Button.a11y.test.tsx` | a11y test example            |
| `.storybook/test-runner.ts`                                      | Interaction + axe-playwright |
| `chromatic.config.json`                                          | Visual regression config     |
| `vitest.config.ts`                                               | Coverage thresholds          |

### CI/CD

| File                               | Purpose           |
| ---------------------------------- | ----------------- |
| `.github/workflows/ci.yml`         | PR pipeline       |
| `.github/pull_request_template.md` | Quality checklist |

### Documentation

| File                      | Purpose              |
| ------------------------- | -------------------- |
| `CONTRIBUTING.md`         | Contributor workflow |
| `ARCHITECTURE.md`         | System architecture  |
| `DESIGN_SYSTEM.md`        | DS usage guide       |
| `CODE_STYLE.md`           | Lint/format/TS rules |
| `COMPONENT_GUIDELINES.md` | Atomic Design rules  |

---

## 2. Configurations

### ESLint rules summary

| Category       | Rules                                                                                                                |
| -------------- | -------------------------------------------------------------------------------------------------------------------- |
| **Custom DS**  | `psicorei/no-hardcoded-colors`, `no-hardcoded-spacing`, `no-inline-styles`, `no-magic-numbers`, `prefer-composition` |
| **Imports**    | `simple-import-sort/imports`, `simple-import-sort/exports`, `no-unused-vars`, `consistent-type-imports`              |
| **Complexity** | `complexity: 12`, `max-depth: 4`, `max-lines: 300`, `max-lines-per-function: 120`                                    |
| **TypeScript** | `recommendedTypeChecked`, `no-explicit-any`, `no-floating-promises`                                                  |
| **Next.js**    | `next/core-web-vitals` via FlatCompat                                                                                |

### TypeScript flags

`strict`, `noImplicitAny`, `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`, `isolatedModules`, `verbatimModuleSyntax`

### Prettier

88 print width, double quotes, semicolons, ES5 trailing commas, LF line endings.

### Husky + lint-staged

| Stage      | Command                                            |
| ---------- | -------------------------------------------------- |
| pre-commit | lint-staged (eslint --fix, prettier, DS typecheck) |
| pre-push   | test, typecheck:design-system, build-storybook     |

---

## 3. Pipelines

### GitHub Actions (`ci.yml`)

| Job           | Steps                                                         |
| ------------- | ------------------------------------------------------------- |
| **quality**   | ESLint, Prettier, DS typecheck, Vitest + coverage artifact    |
| **storybook** | build-storybook, serve, Playwright, test-runner + axe         |
| **chromatic** | Visual regression (requires `CHROMATIC_PROJECT_TOKEN` secret) |
| **build**     | Next.js production build                                      |

### npm scripts

```bash
npm run lint                  # ESLint strict
npm run format:check          # Prettier CI
npm run typecheck:design-system
npm run test:coverage
npm run build-storybook
npm run test:storybook
npm run chromatic             # Visual regression
```

---

## 4. Quality gates (PR merge blockers)

| Gate                    | Enforced by                                           |
| ----------------------- | ----------------------------------------------------- |
| Storybook builds        | CI `storybook` job, pre-push                          |
| Accessibility           | Storybook a11y addon (error), vitest-axe, test-runner |
| Token compliance        | ESLint `psicorei/*` rules                             |
| No hardcoded colors     | `no-hardcoded-colors`                                 |
| No duplicate components | PR checklist + manual review                          |
| Coverage threshold      | Vitest 40% baseline on DS components/hooks            |
| Atomic Design           | ESLint import boundaries + COMPONENT_GUIDELINES       |
| TypeScript (DS)         | `typecheck:design-system`                             |

---

## 5. Checklist — Sprint 0 closure

- [x] ESLint strict + custom token rules
- [x] TypeScript strict flags + DS typecheck scope
- [x] Prettier official config
- [x] Husky pre-commit / pre-push
- [x] lint-staged (eslint, prettier, typecheck)
- [x] Vitest + Testing Library + axe
- [x] Storybook interaction test-runner wired
- [x] Chromatic config + CI job
- [x] GitHub Actions pipeline
- [x] Storybook QA matrix (a11y, responsive, dark, motion, density, audience)
- [x] Documentation (5 files)
- [x] DS type errors fixed (Button, Text, Chip, mui path)
- [ ] Chromatic baseline published (requires token in GitHub secrets)
- [ ] Branch protection rules enabled on GitHub (manual step)
- [ ] Full-project `typecheck` green (legacy modules — Sprint 1 migration)

---

## 6. Recommendations

1. **Add `CHROMATIC_PROJECT_TOKEN`** to GitHub repository secrets and run first baseline on `main`.
2. **Enable branch protection** requiring CI jobs: `quality`, `storybook`, `build`.
3. **Migrate legacy TS errors** in `src/lib/` and `scripts/` incrementally — do not block DS work.
4. **Expand atom test coverage** to 80% before Sprint 1 molecules.
5. **Commit generated tokens** or ensure CI always runs `tokens:build` before lint/test (already in scripts).
6. **Add `http-server`** as devDependency if Storybook test-runner job fails in CI.

---

## 7. Roadmap — Sprint 1

| Week   | Focus                                                                |
| ------ | -------------------------------------------------------------------- |
| **W1** | Molecules: `FormField`, `Input`, `Label` integration, `Alert`        |
| **W2** | Wizard molecules: `WizardProgress`, `WizardFooter`, `CategoryGate`   |
| **W3** | Storybook 100% atom coverage + Chromatic baseline lock               |
| **W4** | Migrate `components/evaluation/` to DS atoms/molecules (incremental) |

### Sprint 1 entry criteria

- CI green on default branch
- Chromatic baseline published
- All atoms have stories + unit + a11y tests
- Molecule specs approved against `PSICOREI_COMPONENT_LIBRARY.md`

### Sprint 1 quality targets

| Metric                       | Target                               |
| ---------------------------- | ------------------------------------ |
| DS test coverage             | ≥80%                                 |
| Storybook stories per atom   | ≥4 (default, variants, states, a11y) |
| axe violations               | 0                                    |
| ESLint warnings              | 0                                    |
| Chromatic unreviewed changes | 0 on merge                           |

---

_Generated as part of Sprint 0 quality infrastructure closure._
