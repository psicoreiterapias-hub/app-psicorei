"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

import type { ThemeMotion } from "../theme/types";

interface MotionContextValue {
  motion: ThemeMotion;
  prefersReduced: boolean;
  setMotion: (m: ThemeMotion) => void;
  duration: (token: string) => string;
}

const MotionContext = createContext<MotionContextValue | null>(null);

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const [prefersReduced, setPrefersReduced] = useState(false);
  const [motion, setMotion] = useState<ThemeMotion>("normal");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const effective = prefersReduced || motion === "reduced" ? "reduced" : "normal";

  const ctx = useMemo<MotionContextValue>(
    () => ({
      motion: effective,
      prefersReduced,
      setMotion,
      duration: (token: string) =>
        effective === "reduced" ? "0ms" : `var(--ps-motion-duration-${token})`,
    }),
    [effective, prefersReduced]
  );

  return <MotionContext.Provider value={ctx}>{children}</MotionContext.Provider>;
}

export function useMotionContext(): MotionContextValue {
  const ctx = useContext(MotionContext);
  if (!ctx) {
    return {
      motion: "normal",
      prefersReduced: false,
      setMotion: (_motion: ThemeMotion) => undefined,
      duration: (t) => `var(--ps-motion-duration-${t})`,
    };
  }
  return ctx;
}
