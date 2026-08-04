import path from "node:path";
import { fileURLToPath } from "node:url";

import react from "@vitejs/plugin-react";
import { mergeConfig } from "vite";

/** @type { import("@storybook/react-vite").StorybookConfig } */
const config = {
  stories: ["../src/design-system/**/*.stories.@(ts|tsx|mdx)"],
  core: {
    disableTelemetry: true,
  },
  addons: [
    "@storybook/addon-docs",
    "@storybook/addon-a11y",
    "@storybook/addon-viewport",
    "@storybook/addon-actions",
    "@storybook/addon-interactions",
    "@chromatic-com/storybook",
  ],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  staticDirs: ["../public"],
  docs: {},
  async viteFinal(storybookConfig) {
    const dirname = path.dirname(fileURLToPath(import.meta.url));

    const plugins = (storybookConfig.plugins ?? []).filter(
      (plugin) =>
        plugin &&
        typeof plugin === "object" &&
        plugin.name !== "vite:react-babel" &&
        plugin.name !== "vite:react-refresh"
    );

    return mergeConfig(
      { ...storybookConfig, plugins },
      {
        plugins: [
          react({
            jsxRuntime: "automatic",
            jsxImportSource: "react",
          }),
        ],
        resolve: {
          alias: {
            "@": path.join(dirname, "../src"),
          },
        },
        esbuild: {
          jsx: "automatic",
          jsxImportSource: "react",
        },
        optimizeDeps: {
          include: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime"],
        },
      }
    );
  },
};

export default config;
