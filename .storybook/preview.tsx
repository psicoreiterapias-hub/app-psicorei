import "../src/app/globals.css";

import type { Preview, StoryContext, StoryFn } from "@storybook/react";
import React from "react";

import { DesignSystemProvider } from "../src/design-system/providers";
import { storybookTheme } from "../src/design-system/tokens/generated/storybook-theme";

const preview: Preview = {
  parameters: {
    controls: { expanded: true },
    layout: "centered",
    docs: { toc: true },
    a11y: {
      test: "error",
      config: {
        rules: [
          { id: "color-contrast", enabled: true },
          { id: "label", enabled: true },
          { id: "button-name", enabled: true },
        ],
      },
    },
    viewport: {
      viewports: {
        mobile: { name: "Mobile", styles: { width: "375px", height: "667px" } },
        tablet: { name: "Tablet", styles: { width: "768px", height: "1024px" } },
        desktop: { name: "Desktop", styles: { width: "1280px", height: "800px" } },
      },
    },
    backgrounds: {
      default: "psicorei",
      values: [
        { name: "psicorei", value: storybookTheme.appBg },
        { name: "surface", value: storybookTheme.appContentBg },
      ],
    },
  },
  decorators: [
    (Story: StoryFn, context: StoryContext) => (
      <DesignSystemProvider
        theme={{
          audience: (context.globals.audience as "patient") ?? "patient",
          density: (context.globals.density as "comfortable") ?? "comfortable",
          mode: (context.globals.mode as "light") ?? "light",
          motion: context.globals.motion === "reduced" ? "reduced" : "normal",
        }}
      >
        {Story()}
      </DesignSystemProvider>
    ),
  ],
  globalTypes: {
    audience: {
      name: "Audience",
      defaultValue: "patient",
      toolbar: {
        icon: "user",
        items: [
          { value: "patient", title: "Patient" },
          { value: "therapist", title: "Therapist" },
          { value: "admin", title: "Admin" },
        ],
      },
    },
    density: {
      name: "Density",
      defaultValue: "comfortable",
      toolbar: {
        icon: "component",
        items: [
          { value: "comfortable", title: "Comfortable" },
          { value: "default", title: "Default" },
          { value: "compact", title: "Compact" },
        ],
      },
    },
    mode: {
      name: "Mode",
      defaultValue: "light",
      toolbar: {
        icon: "circlehollow",
        items: [
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
        ],
      },
    },
    motion: {
      name: "Motion",
      defaultValue: "default",
      toolbar: {
        icon: "lightning",
        items: [
          { value: "default", title: "Default" },
          { value: "reduced", title: "Reduced" },
        ],
      },
    },
  },
};

export default preview;
