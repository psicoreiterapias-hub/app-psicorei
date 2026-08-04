# Psicorei Design System — Implementation

Infraestructura frontend derivada de `PSICOREI_DESIGN_SYSTEM_v1.1.md`.

## Scripts

| Command                   | Description                                                |
| ------------------------- | ---------------------------------------------------------- |
| `npm run tokens:build`    | Regenera CSS, Tailwind theme, MUI palette, Storybook theme |
| `npm run storybook`       | Catálogo visual de atoms (port 6006)                       |
| `npm run test`            | Vitest — design-system tests                               |
| `npm run build-storybook` | Static Storybook export                                    |

## Structure

```
src/design-system/
├── tokens/json/          # Source of truth (framework-agnostic)
├── tokens/generated/     # Auto-generated — do not edit
├── theme/                # ThemeProvider + hooks
├── providers/            # DesignSystemProvider stack
├── hooks/                # useDensity, useTheme, useNotification…
├── utilities/            # cn, focusRingClasses
└── components/atoms/     # Sprint 0 atoms
```

## Usage

```tsx
import { DesignSystemProvider, Button, Text } from "@/design-system";

<DesignSystemProvider theme={{ audience: "patient", density: "comfortable" }}>
  <Text variant="title">Hola</Text>
  <Button variant="primary">Continuar</Button>
</DesignSystemProvider>;
```

## Rules

- No hardcoded colors/spacing/radius in components
- CVA for all variants
- Atoms must not import features/organisms/templates
