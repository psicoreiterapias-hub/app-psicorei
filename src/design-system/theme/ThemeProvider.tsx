"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  defaultTheme,
  type PsicoreiTheme,
  type ThemeAudience,
  themeClassNames,
  type ThemeContrast,
  themeDataAttributes,
  type ThemeDensity,
  type ThemeMode,
  type ThemeMotion,
  type ThemePlatform,
  type ThemeRadius,
} from "./types";

export interface ThemeContextValue {
  theme: PsicoreiTheme;
  setAudience: (audience: ThemeAudience) => void;
  setDensity: (density: ThemeDensity) => void;
  setMotion: (motion: ThemeMotion) => void;
  setContrast: (contrast: ThemeContrast) => void;
  setRadius: (radius: ThemeRadius) => void;
  setPlatform: (platform: ThemePlatform) => void;
  setMode: (mode: ThemeMode) => void;
  updateTheme: (partial: Partial<PsicoreiTheme>) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps {
  children: React.ReactNode;
  initialTheme?: Partial<PsicoreiTheme>;
}

export function ThemeProvider({ children, initialTheme }: ThemeProviderProps) {
  const [theme, setTheme] = useState<PsicoreiTheme>({
    ...defaultTheme,
    ...initialTheme,
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches && theme.motion === "normal") {
      setTheme((t) => ({ ...t, motion: "reduced" }));
    }
  }, [theme.motion]);

  const updateTheme = useCallback((partial: Partial<PsicoreiTheme>) => {
    setTheme((t) => ({ ...t, ...partial }));
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      setAudience: (audience) => updateTheme({ audience }),
      setDensity: (density) => updateTheme({ density }),
      setMotion: (motion) => updateTheme({ motion }),
      setContrast: (contrast) => updateTheme({ contrast }),
      setRadius: (radius) => updateTheme({ radius }),
      setPlatform: (platform) => updateTheme({ platform }),
      setMode: (mode) => updateTheme({ mode }),
      updateTheme,
    }),
    [theme, updateTheme]
  );

  const attrs = themeDataAttributes(theme);
  const className = themeClassNames(theme);

  return (
    <ThemeContext.Provider value={value}>
      <div className={className} {...attrs}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

export function useThemeContext(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useThemeContext must be used within ThemeProvider");
  }
  return ctx;
}

export { ThemeContext };
