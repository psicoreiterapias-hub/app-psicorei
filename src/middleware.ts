import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

import {
  isAdminPath,
  isOnboardingPath,
  isPatientPath,
  isPublicPath,
  isTherapistPath,
  mapLegacyEvalPath,
  MARKETING_ROUTES,
  ONBOARDING_ROUTES,
  PATIENT_ROUTES,
} from "@/config/routes";
import { needsConsentGate, resolvePostAuthPath } from "@/lib/ice/profile";

async function fetchConsentStatus(
  supabase: ReturnType<typeof createServerClient>,
  userId: string
): Promise<"pending" | "complete" | "reaccept_required" | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("consent_status")
    .eq("id", userId)
    .maybeSingle();

  if (error || !data?.consent_status) {
    return null;
  }

  return data.consent_status as "pending" | "complete" | "reaccept_required";
}

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  const legacyRedirect = mapLegacyEvalPath(pathname);
  if (legacyRedirect) {
    const url = request.nextUrl.clone();
    url.pathname = legacyRedirect;
    url.search = "";
    return NextResponse.redirect(url);
  }

  const isLogin = pathname === MARKETING_ROUTES.login;
  const isEvalApi = pathname.startsWith("/api/evaluations");
  const requiresAuth =
    isAdminPath(pathname) ||
    isPatientPath(pathname) ||
    isTherapistPath(pathname) ||
    isOnboardingPath(pathname) ||
    isEvalApi;

  if (requiresAuth && !user && !isLogin) {
    const url = request.nextUrl.clone();
    url.pathname = MARKETING_ROUTES.login;
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  if (user) {
    const consentStatus = await fetchConsentStatus(supabase, user.id);

    if (needsConsentGate(consentStatus) && isPatientPath(pathname)) {
      const url = request.nextUrl.clone();
      url.pathname = ONBOARDING_ROUTES.root;
      url.search = "";
      return NextResponse.redirect(url);
    }

    if (consentStatus === "complete" && isOnboardingPath(pathname)) {
      const url = request.nextUrl.clone();
      url.pathname = PATIENT_ROUTES.dashboard;
      url.search = "";
      return NextResponse.redirect(url);
    }

    if (isLogin) {
      const redirectTo = request.nextUrl.searchParams.get("redirect");
      const url = request.nextUrl.clone();
      url.pathname = resolvePostAuthPath(consentStatus, redirectTo);
      url.search = "";
      return NextResponse.redirect(url);
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/",
    "/register",
    "/forgot-password",
    "/login",
    "/onboarding",
    "/onboarding/:path*",
    "/app/:path*",
    "/therapist/:path*",
    "/admin/:path*",
    "/evaluacion",
    "/evaluacion/:path*",
    "/api/evaluations",
    "/api/evaluations/:path*",
  ],
};
