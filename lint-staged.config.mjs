/** @type {import('lint-staged').Configuration} */
export default {
  "src/design-system/**/*.{ts,tsx}": [
    "eslint --fix --max-warnings=20",
    "prettier --write",
    () => "npm run typecheck:design-system",
  ],
  ".storybook/**/*.{ts,tsx,mjs}": ["eslint --fix --max-warnings=20", "prettier --write"],
  "tools/**/*.{js,mjs}": ["prettier --write"],
  "*.{json,md,css,yml,yaml}": ["prettier --write"],
  "scripts/**/*.{ts,tsx}": ["prettier --write"],
  "src/**/*.{ts,tsx}": (files) => {
    const outsideDesignSystem = files.filter((file) => !file.includes("src/design-system"));
    if (outsideDesignSystem.length === 0) return [];
    return [`prettier --write ${outsideDesignSystem.join(" ")}`];
  },
};
