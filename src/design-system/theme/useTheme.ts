"use client";

import { useThemeContext } from "./ThemeProvider";
import { densityScale, type PsicoreiTheme, type ThemeDensity } from "./types";

export function useTheme(): PsicoreiTheme {
  return useThemeContext().theme;
}

export function useThemeActions() {
  const ctx = useThemeContext();
  return {
    setAudience: ctx.setAudience,
    setDensity: ctx.setDensity,
    setMotion: ctx.setMotion,
    setContrast: ctx.setContrast,
    setRadius: ctx.setRadius,
    setPlatform: ctx.setPlatform,
    setMode: ctx.setMode,
    updateTheme: ctx.updateTheme,
  };
}

export function useDensityScale(): number {
  const { density } = useTheme();
  return densityScale[density];
}

export function useAudienceToken(
  token: "actionPrimary" | "actionSubtle" | "accentClinical"
): string {
  const { audience } = useTheme();
  const map: Record<string, Record<string, string>> = {
    patient: {
      actionPrimary: "var(--ps-semantic-audience-patient-actionPrimary)",
      actionSubtle: "var(--ps-semantic-audience-patient-actionSubtle)",
      accentClinical: "var(--ps-semantic-audience-therapist-accentClinical)",
    },
    therapist: {
      actionPrimary: "var(--ps-semantic-audience-therapist-actionPrimary)",
      actionSubtle: "var(--ps-semantic-audience-patient-actionSubtle)",
      accentClinical: "var(--ps-semantic-audience-therapist-accentClinical)",
    },
    admin: {
      actionPrimary: "var(--ps-semantic-audience-admin-actionPrimary)",
      actionSubtle: "var(--ps-semantic-audience-patient-actionSubtle)",
      accentClinical: "var(--ps-semantic-audience-admin-accentClinical)",
    },
  };
  const patientTokens = map.patient;
  if (!patientTokens) {
    return "";
  }
  return map[audience]?.[token] ?? patientTokens[token] ?? "";
}

export function useDensity(): ThemeDensity {
  return useTheme().density;
}
