"use client";

import { DesignSystemProvider } from "@/design-system";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <DesignSystemProvider
      theme={{
        audience: "patient",
        density: "comfortable",
        platform: "mobile",
        motion: "normal",
        mode: "light",
      }}
    >
      {children}
    </DesignSystemProvider>
  );
}
