import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "../src/design-system/tokens/json");
const OUT = path.resolve(__dirname, "../src/design-system/tokens/generated");

type JsonRecord = Record<string, unknown>;

function readJson(name: string): JsonRecord {
  return JSON.parse(fs.readFileSync(path.join(ROOT, name), "utf-8")) as JsonRecord;
}

function flattenColors(obj: JsonRecord, prefix = ""): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(obj)) {
    const next = prefix ? `${prefix}-${key}` : key;
    if (typeof value === "string") {
      out[next] = value;
    } else if (value && typeof value === "object") {
      Object.assign(out, flattenColors(value as JsonRecord, next));
    }
  }
  return out;
}

function resolveRefs(value: string, palette: Record<string, string>): string {
  return value.replace(/\{([^}]+)\}/g, (_, ref: string) => {
    const key = ref.replace(/\./g, "-");
    return palette[key] ?? ref;
  });
}

function flattenSemantic(
  obj: JsonRecord,
  palette: Record<string, string>,
  prefix = ""
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(obj)) {
    const next = prefix ? `${prefix}-${key}` : key;
    if (typeof value === "string") {
      out[next] = resolveRefs(value, palette);
    } else if (value && typeof value === "object") {
      Object.assign(out, flattenSemantic(value as JsonRecord, palette, next));
    }
  }
  return out;
}

function toCssVars(vars: Record<string, string>, indent = "  "): string {
  return Object.entries(vars)
    .map(([k, v]) => `${indent}--ps-${k}: ${v};`)
    .join("\n");
}

function main(): void {
  fs.mkdirSync(OUT, { recursive: true });

  const colors = readJson("colors.json");
  const semantic = readJson("semantic-colors.json");
  const spacing = readJson("spacing.json");
  const radius = readJson("radius.json");
  const typography = readJson("typography.json");
  const motion = readJson("motion.json");
  const opacity = readJson("opacity.json");
  const elevation = readJson("elevation.json");
  const zIndex = readJson("z-index.json");
  const breakpoints = readJson("breakpoints.json");
  const durations = readJson("durations.json");
  const blur = readJson("blur.json");
  const grid = readJson("grid.json");

  const palette = flattenColors(colors);

  const lightSemantic = flattenSemantic(
    semantic.light as JsonRecord,
    palette,
    "semantic"
  );
  const darkSemantic = flattenSemantic(
    semantic.dark as JsonRecord,
    palette,
    "semantic"
  );

  const cssVars: Record<string, string> = {
    ...Object.fromEntries(Object.entries(palette).map(([k, v]) => [`color-${k}`, v])),
    ...lightSemantic,
    ...Object.fromEntries(
      Object.entries(spacing).flatMap(([k, v]) => {
        if (k === "density") return [];
        return [[`space-${k}`, String(v)]];
      })
    ),
    ...Object.fromEntries(
      Object.entries(radius).flatMap(([k, v]) => {
        if (k === "preset") return [];
        return [[`radius-${k}`, String(v)]];
      })
    ),
    ...Object.fromEntries(
      Object.entries(motion.duration as JsonRecord).map(([k, v]) => [
        `motion-duration-${k}`,
        String(v),
      ])
    ),
    ...Object.fromEntries(
      Object.entries(motion.easing as JsonRecord).map(([k, v]) => [
        `motion-ease-${k}`,
        String(v),
      ])
    ),
    ...Object.fromEntries(
      Object.entries(opacity).map(([k, v]) => [`opacity-${k}`, String(v)])
    ),
    ...Object.fromEntries(
      Object.entries(elevation).map(([k, v]) => [`shadow-${k}`, String(v)])
    ),
    ...Object.fromEntries(
      Object.entries(zIndex).map(([k, v]) => [`z-${k}`, String(v)])
    ),
    ...Object.fromEntries(
      Object.entries(breakpoints).map(([k, v]) => [`breakpoint-${k}`, String(v)])
    ),
    ...Object.fromEntries(
      Object.entries(grid.container as JsonRecord).map(([k, v]) => [
        `grid-container-${k}`,
        String(v),
      ])
    ),
    ...Object.fromEntries(
      Object.entries(blur).map(([k, v]) => [`blur-${k}`, String(v)])
    ),
    "font-sans": String((typography.fontFamily as JsonRecord).sans),
    "density-comfortable": String((spacing.density as JsonRecord).comfortable),
    "density-default": String((spacing.density as JsonRecord).default),
    "density-compact": String((spacing.density as JsonRecord).compact),
  };

  const css = `/* AUTO-GENERATED — do not edit. Run: npm run tokens:build */
:root {
${toCssVars(cssVars)}
}

.dark {
${toCssVars(darkSemantic)}
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --ps-motion-duration-instant: 0ms;
    --ps-motion-duration-fast: 0ms;
    --ps-motion-duration-normal: 0ms;
    --ps-motion-duration-slow: 0ms;
    --ps-motion-duration-slower: 0ms;
  }
}
`;

  fs.writeFileSync(path.join(OUT, "variables.css"), css);

  const tailwindTheme = `@theme inline {
  --font-sans: var(--ps-font-sans);
${Object.entries(palette)
  .map(([k, v]) => `  --color-${k}: ${v};`)
  .join("\n")}
${Object.entries(lightSemantic)
  .slice(0, 20)
  .map(([k, v]) => `  --color-${k}: var(--ps-${k});`)
  .join("\n")}
  --spacing-1: var(--ps-space-1);
  --spacing-2: var(--ps-space-2);
  --spacing-3: var(--ps-space-3);
  --spacing-4: var(--ps-space-4);
  --spacing-6: var(--ps-space-6);
  --spacing-8: var(--ps-space-8);
  --spacing-12: var(--ps-space-12);
  --radius-sm: var(--ps-radius-sm);
  --radius-md: var(--ps-radius-md);
  --radius-lg: var(--ps-radius-lg);
  --radius-xl: var(--ps-radius-xl);
  --radius-full: var(--ps-radius-full);
  --shadow-sm: var(--ps-shadow-2);
  --shadow-md: var(--ps-shadow-3);
  --shadow-lg: var(--ps-shadow-4);
  --breakpoint-sm: ${breakpoints.sm};
  --breakpoint-md: ${breakpoints.md};
  --breakpoint-lg: ${breakpoints.lg};
  --breakpoint-xl: ${breakpoints.xl};
}
`;

  fs.writeFileSync(path.join(OUT, "tailwind-theme.css"), tailwindTheme);

  const muiTheme = `/* AUTO-GENERATED MUI theme reference */
export const psicoreiMuiPalette = {
  primary: { main: "${palette["primary-300"]}", light: "${palette["primary-100"]}", dark: "${palette["primary-600"]}", contrastText: "${lightSemantic["semantic-text-inverse"] ?? "#FFFFFF"}" },
  secondary: { main: "${palette["secondary-500"]}", light: "${palette["secondary-100"]}", dark: "${palette["secondary-700"]}", contrastText: "#FFFFFF" },
  error: { main: "${palette["error-500"]}", light: "${palette["error-50"]}", dark: "${palette["error-700"]}" },
  warning: { main: "${palette["warning-500"]}", light: "${palette["warning-50"]}", dark: "${palette["warning-700"]}" },
  info: { main: "${palette["info-500"]}", light: "${palette["info-50"]}", dark: "${palette["info-700"]}" },
  success: { main: "${palette["success-500"]}", light: "${palette["success-50"]}", dark: "${palette["success-700"]}" },
  background: { default: "${lightSemantic["semantic-background-default"]}", paper: "${palette["surface-default"]}" },
  text: { primary: "${lightSemantic["semantic-text-primary"]}", secondary: "${lightSemantic["semantic-text-secondary"]}", disabled: "${lightSemantic["semantic-text-disabled"]}" },
} as const;
`;

  fs.writeFileSync(path.join(OUT, "mui-palette.ts"), muiTheme);

  const storybookTheme = `export const storybookTheme = {
  colorPrimary: "${palette["primary-300"]}",
  colorSecondary: "${palette["secondary-500"]}",
  appBg: "${palette["neutral-50"]}",
  appContentBg: "${palette["surface-default"]}",
  textColor: "${palette["neutral-800"]}",
  barTextColor: "${palette["neutral-600"]}",
  barSelectedColor: "${palette["primary-300"]}",
  barBg: "${palette["surface-default"]}",
  inputBg: "${palette["surface-default"]}",
  brandTitle: "Psicorei Design System",
} as const;
`;

  fs.writeFileSync(path.join(OUT, "storybook-theme.ts"), storybookTheme);

  const manifest = {
    colors,
    semantic,
    spacing,
    radius,
    typography,
    motion,
    opacity,
    elevation,
    zIndex,
    breakpoints,
    durations,
    blur,
    grid,
    generatedAt: new Date().toISOString(),
  };

  fs.writeFileSync(
    path.join(OUT, "tokens-manifest.json"),
    JSON.stringify(manifest, null, 2)
  );

  console.log("✓ Tokens generated:", OUT);
}

main();
