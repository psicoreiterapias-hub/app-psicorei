import { createClient } from "@/lib/supabase/server";

import type { ConsentStatus, IceProfile } from "./types";

const PROFILE_COLUMNS =
  "id, full_name, country_code, preferred_locale, preferred_currency, timezone, unit_system, consent_status, locale";

function mapProfile(row: Record<string, unknown>): IceProfile {
  return {
    id: String(row.id),
    fullName: row.full_name ? String(row.full_name) : null,
    countryCode: row.country_code ? String(row.country_code) : null,
    preferredLocale: row.preferred_locale ? String(row.preferred_locale) : null,
    preferredCurrency: row.preferred_currency ? String(row.preferred_currency) : null,
    timezone: row.timezone ? String(row.timezone) : null,
    unitSystem: (row.unit_system as IceProfile["unitSystem"]) ?? null,
    consentStatus: (row.consent_status as ConsentStatus | null) ?? null,
    locale: String(row.locale ?? "es"),
  };
}

export async function getIceProfile(userId: string): Promise<IceProfile | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select(PROFILE_COLUMNS)
    .eq("id", userId)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return mapProfile(data as Record<string, unknown>);
}

export async function getConsentStatus(userId: string): Promise<ConsentStatus | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("consent_status")
    .eq("id", userId)
    .maybeSingle();

  if (error || !data?.consent_status) {
    return null;
  }

  return data.consent_status as ConsentStatus;
}

export function needsConsentGate(status: ConsentStatus | null): boolean {
  return status === "pending" || status === "reaccept_required";
}

export function resolvePostAuthPath(
  consentStatus: ConsentStatus | null,
  redirectTo?: string | null
): string {
  if (needsConsentGate(consentStatus)) {
    return "/onboarding";
  }

  if (redirectTo && redirectTo.startsWith("/") && !redirectTo.startsWith("//")) {
    return redirectTo;
  }

  return "/app/dashboard";
}
