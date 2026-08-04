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

/** ICE onboarding — authenticated, consent pending allowed */
export const ONBOARDING_ROUTES = {
  root: "/onboarding",
  preferences: "/onboarding/preferences",
  consent: "/onboarding/consent",
} as const;

/** Patient portal — authenticated */
export const PATIENT_ROUTES = {
  root: "/app",
  dashboard: "/app/dashboard",
  profile: "/app/profile",
  evaluation: "/app/evaluation",
  evaluationBiomagnetic: "/app/evaluation/biomagnetic",
  evaluationDosha: "/app/evaluation/dosha",
  results: "/app/results",
  history: "/app/history",
  settings: "/app/settings",
  settingsPrivacy: "/app/settings/privacy",
  plan: "/app/plan",
} as const;

/** Biomagnetic evaluation flow — patient portal */
export const BIOMagnetic_EVAL_ROUTES = {
  disclaimer: PATIENT_ROUTES.evaluationBiomagnetic,
  start: `${PATIENT_ROUTES.evaluationBiomagnetic}/start`,
  wizard: (id: string) => `${PATIENT_ROUTES.evaluationBiomagnetic}/${id}` as const,
  result: (id: string) => `${PATIENT_ROUTES.results}/${id}` as const,
} as const;

/** @deprecated Use BIOMagnetic_EVAL_ROUTES — redirects via middleware */
export const LEGACY_ROUTES = {
  evaluation: "/evaluacion",
} as const;

export function mapLegacyEvalPath(pathname: string): string | null {
  if (pathname === "/evaluacion" || pathname === "/evaluacion/") {
    return BIOMagnetic_EVAL_ROUTES.start;
  }

  const resultMatch = pathname.match(/^\/evaluacion\/([^/]+)\/resultado\/?$/);
  if (resultMatch?.[1]) {
    return BIOMagnetic_EVAL_ROUTES.result(resultMatch[1]);
  }

  const wizardMatch = pathname.match(/^\/evaluacion\/([^/]+)\/?$/);
  if (wizardMatch?.[1]) {
    return BIOMagnetic_EVAL_ROUTES.wizard(wizardMatch[1]);
  }

  return null;
}

export function isBiomagneticWizardPath(pathname: string): boolean {
  return /^\/app\/evaluation\/biomagnetic\/(?!start(?:\/|$))[^/]+\/?$/.test(pathname);
}

/** Therapist portal — authenticated */
export const THERAPIST_ROUTES = {
  root: "/therapist",
  dashboard: "/therapist/dashboard",
  patients: "/therapist/patients",
  evaluations: "/therapist/evaluations",
  evaluationDetail: (id: string) => `/therapist/evaluations/${id}`,
  knowledge: "/therapist/knowledge",
  schedule: "/therapist/schedule",
  profile: "/therapist/profile",
} as const;

/** Admin portal */
export const ADMIN_ROUTES = {
  root: "/admin",
  knowledge: "/admin/knowledge",
  compliance: "/admin/compliance",
  therapists: "/admin/therapists",
  users: "/admin/users",
} as const;

export const PUBLIC_PATHS = [
  MARKETING_ROUTES.home,
  MARKETING_ROUTES.login,
  MARKETING_ROUTES.register,
  MARKETING_ROUTES.forgotPassword,
] as const;

export const ONBOARDING_PROTECTED_PREFIXES = ["/onboarding"] as const;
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
  {
    path: PATIENT_ROUTES.plan,
    label: "Mi Plan",
    audience: "patient",
    protected: true,
  },
];

export function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some((p) => pathname === p);
}

export function isOnboardingPath(pathname: string): boolean {
  return ONBOARDING_PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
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
