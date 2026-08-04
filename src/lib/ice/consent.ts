import { createClient } from "@/lib/supabase/server";

import { REQUIRED_CONSENT_TYPES } from "./fallback-data";
import type { ConsentType, OnboardingConsentInput } from "./types";

export async function resolveDisclaimerText(
  slug: string,
  countryCode: string,
  localeCode: string
): Promise<string | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("resolve_disclaimer_text", {
    p_slug: slug,
    p_country_code: countryCode,
    p_locale_code: localeCode,
  });

  if (error || !data) {
    return null;
  }

  return String(data);
}

export function consentInputToTypes(input: OnboardingConsentInput): ConsentType[] {
  const granted: ConsentType[] = [];

  if (input.terms) granted.push("terms_of_service");
  if (input.privacy) granted.push("privacy_policy");
  if (input.dataProcessing) granted.push("data_processing");
  if (input.marketing) granted.push("marketing_email");
  if (input.analytics) granted.push("analytics");

  return granted;
}

export function validateRequiredConsents(input: OnboardingConsentInput): boolean {
  return input.terms && input.privacy && input.dataProcessing;
}

export async function recordUserConsents(params: {
  userId: string;
  countryCode: string;
  localeCode: string;
  consents: ConsentType[];
}): Promise<{ ok: true } | { ok: false; message: string }> {
  const supabase = await createClient();

  const rows = params.consents.map((consentType) => ({
    user_id: params.userId,
    consent_type: consentType,
    action: "granted" as const,
    country_code: params.countryCode,
    locale_code: params.localeCode,
    source: "registration" as const,
  }));

  const { error } = await supabase
    .schema("compliance")
    .from("user_consents")
    .insert(rows);

  if (error) {
    return { ok: false, message: error.message };
  }

  return { ok: true };
}

export async function completeConsentFlow(params: {
  userId: string;
  countryCode: string;
  localeCode: string;
  input: OnboardingConsentInput;
}): Promise<{ ok: true } | { ok: false; message: string }> {
  if (!validateRequiredConsents(params.input)) {
    return { ok: false, message: "Missing required consents" };
  }

  const consents = consentInputToTypes(params.input);
  const ledger = await recordUserConsents({
    userId: params.userId,
    countryCode: params.countryCode,
    localeCode: params.localeCode,
    consents,
  });

  if (!ledger.ok) {
    return ledger;
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      consent_status: "complete",
      onboarding_completed: true,
      privacy_settings: {
        marketing: Boolean(params.input.marketing),
        analytics: Boolean(params.input.analytics),
      },
    })
    .eq("id", params.userId);

  if (error) {
    return { ok: false, message: error.message };
  }

  return { ok: true };
}

export function listRequiredConsentTypes(): readonly ConsentType[] {
  return REQUIRED_CONSENT_TYPES;
}
