/**
 * Official route map — single source of truth for navigation and middleware.
 * No business logic; structure only.
 */

export type RouteAudience = "public" | "patient" | "therapist" | "admin";

export interface AppRoute {
  path: string;
  label: string;
  audience: RouteAudience;
  protected: boolean;
  /** Bottom nav item id when applicable */
  navId?: string;
}

/** Marketing & auth — public */
export const MARKETING_ROUTES = {
  home: "/",
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
} as const;

/** Patient portal — authenticated */
export const PATIENT_ROUTES = {
  root: "/app",
  dashboard: "/app/dashboard",
  profile: "/app/profile",
  evaluation: "/app/evaluation",
  results: "/app/results",
  history: "/app/history",
  settings: "/app/settings",
} as const;

/** Therapist portal — authenticated */
export const THERAPIST_ROUTES = {
  root: "/therapist",
  dashboard: "/therapist/dashboard",
  patients: "/therapist/patients",
  evaluations: "/therapist/evaluations",
  knowledge: "/therapist/knowledge",
} as const;

/** Legacy evaluation flow — kept during migration */
export const LEGACY_ROUTES = {
  evaluation: "/evaluacion",
} as const;

export const PUBLIC_PATHS = [
  MARKETING_ROUTES.home,
  MARKETING_ROUTES.login,
  MARKETING_ROUTES.register,
  MARKETING_ROUTES.forgotPassword,
] as const;

export const PATIENT_PROTECTED_PREFIXES = ["/app"] as const;
export const THERAPIST_PROTECTED_PREFIXES = ["/therapist"] as const;
export const ADMIN_PROTECTED_PREFIXES = ["/admin"] as const;

export const PATIENT_ROUTE_REGISTRY: AppRoute[] = [
  {
    path: PATIENT_ROUTES.dashboard,
    label: "Inicio",
    audience: "patient",
    protected: true,
    navId: "dashboard",
  },
  {
    path: PATIENT_ROUTES.evaluation,
    label: "Evaluación",
    audience: "patient",
    protected: true,
    navId: "evaluation",
  },
  {
    path: PATIENT_ROUTES.history,
    label: "Historial",
    audience: "patient",
    protected: true,
    navId: "history",
  },
  {
    path: PATIENT_ROUTES.profile,
    label: "Perfil",
    audience: "patient",
    protected: true,
    navId: "profile",
  },
  {
    path: PATIENT_ROUTES.results,
    label: "Resultados",
    audience: "patient",
    protected: true,
  },
  {
    path: PATIENT_ROUTES.settings,
    label: "Ajustes",
    audience: "patient",
    protected: true,
  },
];

export function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some((p) => pathname === p);
}

export function isPatientPath(pathname: string): boolean {
  return PATIENT_PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

export function isTherapistPath(pathname: string): boolean {
  return THERAPIST_PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

export function isAdminPath(pathname: string): boolean {
  return ADMIN_PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

export function matchPatientNavId(pathname: string): string | undefined {
  const match = PATIENT_ROUTE_REGISTRY.find(
    (route) => route.navId && pathname.startsWith(route.path)
  );
  return match?.navId;
}
