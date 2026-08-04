import type { IconName } from "../design-system/components/atoms/icon";
import { PATIENT_ROUTES } from "./routes";

export interface PatientNavItem {
  id: string;
  label: string;
  href: string;
  icon: IconName;
}

export const PATIENT_BOTTOM_NAV: PatientNavItem[] = [
  {
    id: "dashboard",
    label: "Inicio",
    href: PATIENT_ROUTES.dashboard,
    icon: "layoutDashboard",
  },
  {
    id: "evaluation",
    label: "Evaluación",
    href: PATIENT_ROUTES.evaluation,
    icon: "fileText",
  },
  {
    id: "history",
    label: "Historial",
    href: PATIENT_ROUTES.history,
    icon: "history",
  },
  {
    id: "profile",
    label: "Perfil",
    href: PATIENT_ROUTES.profile,
    icon: "user",
  },
];

export function resolvePatientNavActiveId(pathname: string): string {
  const item = PATIENT_BOTTOM_NAV.find((nav) => pathname.startsWith(nav.href));
  return item?.id ?? "dashboard";
}
