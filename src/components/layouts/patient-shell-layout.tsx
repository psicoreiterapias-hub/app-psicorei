"use client";

import { usePathname } from "next/navigation";

import {
  PATIENT_BOTTOM_NAV,
  resolvePatientNavActiveId,
} from "@/config/patient-navigation";
import { PatientAppShell } from "@/design-system";

const ROUTE_TITLES: Record<string, string> = {
  "/app/dashboard": "Inicio",
  "/app/evaluation": "Evaluación",
  "/app/history": "Historial",
  "/app/profile": "Perfil",
  "/app/results": "Resultados",
  "/app/settings": "Ajustes",
};

export function PatientShellLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const activeNavId = resolvePatientNavActiveId(pathname);
  const title = ROUTE_TITLES[pathname] ?? "Psicorei";

  return (
    <PatientAppShell
      title={title}
      bottomNavItems={PATIENT_BOTTOM_NAV}
      activeNavId={activeNavId}
      showBack={pathname !== "/app/dashboard"}
      backHref="/app/dashboard"
    >
      {children}
    </PatientAppShell>
  );
}
