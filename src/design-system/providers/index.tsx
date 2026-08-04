"use client";

import type { ReactNode } from "react";

import { ThemeProvider } from "../theme/ThemeProvider";
import type { PsicoreiTheme } from "../theme/types";
import { AccessibilityProvider } from "./AccessibilityProvider";
import { DensityProvider } from "./DensityProvider";
import { DialogProvider } from "./DialogProvider";
import { MotionProvider } from "./MotionProvider";
import { NotificationProvider } from "./NotificationProvider";

export interface DesignSystemProviderProps {
  children: ReactNode;
  theme?: Partial<PsicoreiTheme>;
}

export function DesignSystemProvider({ children, theme }: DesignSystemProviderProps) {
  return (
    <ThemeProvider {...(theme !== undefined ? { initialTheme: theme } : {})}>
      <DensityProvider density={theme?.density ?? "default"}>
        <MotionProvider>
          <AccessibilityProvider>
            <NotificationProvider>
              <DialogProvider>{children}</DialogProvider>
            </NotificationProvider>
          </AccessibilityProvider>
        </MotionProvider>
      </DensityProvider>
    </ThemeProvider>
  );
}

export { ThemeProvider } from "../theme/ThemeProvider";
export { AccessibilityProvider } from "./AccessibilityProvider";
export { DensityProvider } from "./DensityProvider";
export { DialogProvider } from "./DialogProvider";
export { MotionProvider } from "./MotionProvider";
export { NotificationProvider } from "./NotificationProvider";
export { ToastProvider } from "./ToastProvider";
