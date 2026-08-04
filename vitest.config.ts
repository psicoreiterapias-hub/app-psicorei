import path from "node:path";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/design-system/test/setup.ts"],
    include: [
      "src/design-system/**/*.test.{ts,tsx}",
      "src/design-system/**/*.a11y.test.{ts,tsx}",
      "src/lib/inference-engine/**/*.test.ts",
    ],
    coverage: {
      provider: "v8",
      include: ["src/design-system/components/**", "src/design-system/hooks/**"],
      exclude: ["**/*.stories.*", "**/*.test.*", "**/*.a11y.test.*", "**/index.ts"],
      thresholds: {
        lines: 20,
        functions: 20,
        branches: 15,
        statements: 20,
      },
      reporter: ["text", "json-summary", "lcov"],
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
