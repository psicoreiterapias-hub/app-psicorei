"use client";

import { usePathname } from "next/navigation";

import {
  PATIENT_BOTTOM_NAV,
  resolvePatientNavActiveId,
} from "@/config/patient-navigation";
import {
  BIOMagnetic_EVAL_ROUTES,
  isBiomagneticWizardPath,
  PATIENT_ROUTES,
} from "@/config/routes";
import { PatientAppShell } from "@/design-system";

const ROUTE_ENTRIES = Object.entries({
  "/app/dashboard": "Inicio",
  "/app/settings/privacy": "Privacidad",
  "/app/evaluation/biomagnetic/start": "Evaluación",
  "/app/evaluation": "Evaluación",
  "/app/history": "Historial",
  "/app/profile": "Perfil",
  "/app/results": "Resultados",
  "/app/settings": "Ajustes",
  "/app/plan": "Mi Plan",
}).sort(([a], [b]) => b.length - a.length);

export function PatientShellLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const activeNavId = resolvePatientNavActiveId(pathname);
  const isWizard = isBiomagneticWizardPath(pathname);

  const title =
    ROUTE_ENTRIES.find(
      ([path]) => pathname === path || pathname.startsWith(`${path}/`)
    )?.[1] ?? (isWizard ? "Evaluación" : "Psicorei");

  const backHref = isWizard
    ? BIOMagnetic_EVAL_ROUTES.disclaimer
    : pathname.startsWith(PATIENT_ROUTES.settings)
      ? PATIENT_ROUTES.settings
      : PATIENT_ROUTES.dashboard;

  const showBack = pathname !== PATIENT_ROUTES.dashboard;

  return (
    <PatientAppShell
      title={title}
      bottomNavItems={PATIENT_BOTTOM_NAV}
      activeNavId={activeNavId}
      showBack={showBack}
      backHref={backHref}
      showBottomNav={!isWizard}
    >
      {children}
    </PatientAppShell>
  );
}
