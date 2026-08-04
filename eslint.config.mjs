import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FlatCompat } from "@eslint/eslintrc";
import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import tseslint from "typescript-eslint";
import psicoreiPlugin from "./tools/eslint-plugin-psicorei/index.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const compat = new FlatCompat({ baseDirectory: __dirname });

export default tseslint.config(
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "storybook-static/**",
      "src/design-system/tokens/generated/**",
      "coverage/**",
      "dist/**",
    ],
  },
  js.configs.recommended,
  ...compat.extends("next/core-web-vitals"),
  prettier,
  {
    files: ["**/*.{js,mjs,cjs}"],
    ...tseslint.configs.disableTypeChecked,
  },
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      ...tseslint.configs.recommendedTypeChecked,
      ...tseslint.configs.stylisticTypeChecked,
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.eslint.json"],
        tsconfigRootDir: __dirname,
      },
    },
    plugins: {
      "simple-import-sort": simpleImportSort,
      psicorei: psicoreiPlugin,
    },
    rules: {
      "simple-import-sort/imports": "error",
      "simple-import-sort/exports": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
        },
      ],
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { prefer: "type-imports", fixStyle: "inline-type-imports" },
      ],
      "@typescript-eslint/no-import-type-side-effects": "error",
      complexity: ["error", { max: 12 }],
      "max-depth": ["error", 4],
      "max-lines": ["warn", { max: 300, skipBlankLines: true, skipComments: true }],
      "max-lines-per-function": [
        "warn",
        { max: 120, skipBlankLines: true, skipComments: true },
      ],
      "react/jsx-no-useless-fragment": "warn",
      "react/no-unstable-nested-components": ["warn", { allowAsProps: true }],
      "psicorei/no-hardcoded-colors": "error",
      "psicorei/no-hardcoded-spacing": "error",
      "psicorei/no-inline-styles": "error",
      "psicorei/no-magic-numbers": "warn",
      "psicorei/prefer-composition": "warn",
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": [
        "error",
        { checksVoidReturn: { attributes: false } },
      ],
    },
  },
  {
    files: ["tools/**/*.js"],
    ...tseslint.configs.disableTypeChecked,
    rules: {
      "import/no-anonymous-default-export": "off",
      "no-unused-vars": "off",
    },
  },
  {
    files: ["src/design-system/components/**/*.{ts,tsx}"],
    rules: {
      "@next/next/no-img-element": "off",
    },
  },
  {
    files: [
      "**/*.test.{ts,tsx}",
      "**/*.stories.{ts,tsx}",
      "scripts/**",
      ".storybook/**",
    ],
    rules: {
      "psicorei/no-hardcoded-colors": "off",
      "psicorei/no-hardcoded-spacing": "off",
      "psicorei/no-magic-numbers": "off",
      "max-lines": "off",
      "max-lines-per-function": "off",
    },
  }
);
