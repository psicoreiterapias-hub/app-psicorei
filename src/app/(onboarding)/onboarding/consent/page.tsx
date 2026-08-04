import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";

import { OnboardingConsentStep } from "@/components/onboarding/onboarding-consent-step";
import { ONBOARDING_ROUTES } from "@/config/routes";
import { resolveDisclaimerText } from "@/lib/ice/consent";
import { getIceProfile } from "@/lib/ice/profile";
import { createClient } from "@/lib/supabase/server";

export default async function OnboardingConsentPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const profile = await getIceProfile(user.id);
  const countryCode = profile?.countryCode;

  if (!countryCode) {
    redirect(ONBOARDING_ROUTES.root);
  }

  const localeCode = profile?.preferredLocale ?? profile?.locale ?? "es";
  const t = await getTranslations();
  const resolvedDisclaimer =
    (await resolveDisclaimerText("registration", countryCode, localeCode)) ??
    t("compliance.disclaimer.core");

  return (
    <OnboardingConsentStep
      disclaimerText={resolvedDisclaimer}
      legalDocumentText={t("onboarding.consent.legalPlaceholder")}
    />
  );
}
