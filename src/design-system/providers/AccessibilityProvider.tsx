"use client";

import { createContext, useContext, useMemo, useState } from "react";

import type { ThemeContrast } from "../theme/types";

interface AccessibilityContextValue {
  contrast: ThemeContrast;
  setContrast: (c: ThemeContrast) => void;
  announce: (message: string, priority?: "polite" | "assertive") => void;
}

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const [contrast, setContrast] = useState<ThemeContrast>("normal");
  const [liveMessage, setLiveMessage] = useState("");
  const [livePriority, setLivePriority] = useState<"polite" | "assertive">("polite");

  const announce = (message: string, priority: "polite" | "assertive" = "polite") => {
    setLivePriority(priority);
    setLiveMessage("");
    requestAnimationFrame(() => setLiveMessage(message));
  };

  const value = useMemo(() => ({ contrast, setContrast, announce }), [contrast]);

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
      <div
        role="status"
        aria-live={livePriority}
        aria-atomic="true"
        className="sr-only"
      >
        {liveMessage}
      </div>
    </AccessibilityContext.Provider>
  );
}

export function useAccessibilityContext(): AccessibilityContextValue {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    return {
      contrast: "normal",
      setContrast: (_contrast: ThemeContrast) => undefined,
      announce: (_message: string, _priority?: "polite" | "assertive") => undefined,
    };
  }
  return ctx;
}
