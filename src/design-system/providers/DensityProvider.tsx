"use client";

import { createContext, useContext, useMemo, useState } from "react";

import type { ThemeDensity } from "../theme/types";
import { densityScale } from "../theme/types";

interface DensityContextValue {
  density: ThemeDensity;
  scale: number;
  setDensity: (d: ThemeDensity) => void;
}

const DensityContext = createContext<DensityContextValue | null>(null);

export function DensityProvider({
  children,
  density = "default",
}: {
  children: React.ReactNode;
  density?: ThemeDensity;
}) {
  const [value, setDensity] = useState<ThemeDensity>(density);
  const ctx = useMemo(
    () => ({ density: value, scale: densityScale[value], setDensity }),
    [value]
  );
  return <DensityContext.Provider value={ctx}>{children}</DensityContext.Provider>;
}

export function useDensityContext(): DensityContextValue {
  const ctx = useContext(DensityContext);
  if (!ctx) {
    return {
      density: "default",
      scale: 1,
      setDensity: (_density: ThemeDensity) => undefined,
    };
  }
  return ctx;
}
