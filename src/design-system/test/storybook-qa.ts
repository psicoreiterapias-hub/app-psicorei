/**
 * Storybook QA matrix — every atom story must validate these dimensions.
 * Enforced via Storybook toolbar globals + a11y addon + Chromatic snapshots.
 */
export const STORYBOOK_QA_MATRIX = {
  accessibility: {
    addon: "@storybook/addon-a11y",
    mode: "error",
    checks: ["color-contrast", "aria-roles", "keyboard-focus"],
  },
  responsive: {
    addon: "@storybook/addon-viewport",
    viewports: ["mobile", "tablet", "desktop"],
  },
  darkTheme: {
    global: "mode",
    values: ["light", "dark"],
  },
  motion: {
    global: "motion",
    values: ["default", "reduced"],
  },
  density: {
    global: "density",
    values: ["comfortable", "default", "compact"],
  },
  audience: {
    global: "audience",
    values: ["patient", "therapist", "admin"],
  },
} as const;

export type StorybookQADimension = keyof typeof STORYBOOK_QA_MATRIX;

export const REQUIRED_STORYBOOK_QA: StorybookQADimension[] = [
  "accessibility",
  "responsive",
  "darkTheme",
  "motion",
  "density",
  "audience",
];
