"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { ONBOARDING_ROUTES, PATIENT_ROUTES } from "@/config/routes";
import { LOCALE_COOKIE } from "@/i18n/config";
import { resolveAppLocaleFromPreferred } from "@/lib/ice/format";
import { completeConsentFlow } from "@/lib/ice/consent";
import type {
  OnboardingConsentInput,
  OnboardingCountryInput,
  OnboardingPreferencesInput,
} from "@/lib/ice/types";
import { createClient } from "@/lib/supabase/server";

async function requireSessionUserId(): Promise<string> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return user.id;
}

export async function saveOnboardingCountry(input: OnboardingCountryInput) {
  const userId = await requireSessionUserId();
  const supabase = await createClient();

  const { error } = await supabase
    .from("profiles")
    .update({
      country_code: input.countryCode,
      preferred_locale: input.preferredLocale,
      locale: resolveAppLocaleFromPreferred(input.preferredLocale),
    })
    .eq("id", userId);

  if (error) {
    return { ok: false as const, message: error.message };
  }

  const cookieStore = await cookies();
  cookieStore.set(LOCALE_COOKIE, resolveAppLocaleFromPreferred(input.preferredLocale), {
    path: "/",
    sameSite: "lax",
  });

  redirect(ONBOARDING_ROUTES.preferences);
}

export async function saveOnboardingPreferences(input: OnboardingPreferencesInput) {
  const userId = await requireSessionUserId();
  const supabase = await createClient();

  const { error } = await supabase
    .from("profiles")
    .update({
      timezone: input.timezone,
      preferred_currency: input.preferredCurrency,
      unit_system: input.unitSystem,
    })
    .eq("id", userId);

  if (error) {
    return { ok: false as const, message: error.message };
  }

  redirect(ONBOARDING_ROUTES.consent);
}

export async function completeOnboarding(input: OnboardingConsentInput) {
  const userId = await requireSessionUserId();
  const supabase = await createClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("country_code, preferred_locale, locale")
    .eq("id", userId)
    .maybeSingle();

  const countryCode = profile?.country_code ?? "MX";
  const localeCode = profile?.preferred_locale ?? profile?.locale ?? "es";

  const result = await completeConsentFlow({
    userId,
    countryCode,
    localeCode,
    input,
  });

  if (!result.ok) {
    return result;
  }

  redirect(PATIENT_ROUTES.dashboard);
}
