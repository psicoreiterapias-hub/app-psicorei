export type ThemeAudience = "patient" | "therapist" | "admin";
export type ThemeDensity = "comfortable" | "default" | "compact";
export type ThemeMotion = "normal" | "reduced";
export type ThemeContrast = "normal" | "high";
export type ThemeRadius = "soft" | "rounded";
export type ThemePlatform = "mobile" | "desktop";
export type ThemeMode = "light" | "dark";

export interface PsicoreiTheme {
  audience: ThemeAudience;
  density: ThemeDensity;
  motion: ThemeMotion;
  contrast: ThemeContrast;
  radius: ThemeRadius;
  platform: ThemePlatform;
  mode: ThemeMode;
}

export const defaultTheme: PsicoreiTheme = {
  audience: "patient",
  density: "comfortable",
  motion: "normal",
  contrast: "normal",
  radius: "rounded",
  platform: "mobile",
  mode: "light",
};

export const densityScale: Record<ThemeDensity, number> = {
  comfortable: 1.25,
  default: 1,
  compact: 0.875,
};

export function themeDataAttributes(theme: PsicoreiTheme): Record<string, string> {
  return {
    "data-audience": theme.audience,
    "data-density": theme.density,
    "data-motion": theme.motion,
    "data-contrast": theme.contrast,
    "data-radius": theme.radius,
    "data-platform": theme.platform,
    "data-theme": theme.mode,
  };
}

export function themeClassNames(theme: PsicoreiTheme): string {
  const classes = [
    theme.mode === "dark" ? "dark" : "",
    theme.contrast === "high" ? "ps-contrast-high" : "",
    theme.motion === "reduced" ? "ps-motion-reduced" : "",
    `ps-density-${theme.density}`,
    `ps-radius-${theme.radius}`,
    `ps-audience-${theme.audience}`,
  ];
  return classes.filter(Boolean).join(" ");
}
