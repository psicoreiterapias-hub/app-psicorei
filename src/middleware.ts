import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

import {
  isAdminPath,
  isPatientPath,
  isPublicPath,
  isTherapistPath,
  MARKETING_ROUTES,
} from "@/config/routes";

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
  const isLogin = pathname === MARKETING_ROUTES.login;
  const isLegacyEval = pathname.startsWith("/evaluacion");
  const isEvalApi = pathname.startsWith("/api/evaluations");
  const requiresAuth =
    isAdminPath(pathname) ||
    isPatientPath(pathname) ||
    isTherapistPath(pathname) ||
    isLegacyEval ||
    isEvalApi;

  if (requiresAuth && !user && !isLogin) {
    const url = request.nextUrl.clone();
    url.pathname = MARKETING_ROUTES.login;
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  if (user && isLogin) {
    const redirectTo = request.nextUrl.searchParams.get("redirect");
    const url = request.nextUrl.clone();
    url.pathname =
      redirectTo && !isPublicPath(redirectTo) ? redirectTo : "/app/dashboard";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: [
    "/",
    "/register",
    "/forgot-password",
    "/login",
    "/app/:path*",
    "/therapist/:path*",
    "/admin/:path*",
    "/evaluacion/:path*",
    "/api/evaluations",
    "/api/evaluations/:path*",
  ],
};
