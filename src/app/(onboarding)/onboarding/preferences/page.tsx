import { redirect } from "next/navigation";

import { OnboardingPreferencesStep } from "@/components/onboarding/onboarding-preferences-step";
import { ONBOARDING_ROUTES } from "@/config/routes";
import { getCountryByCode, getRegionalFormat } from "@/lib/ice/countries";
import { getIceProfile } from "@/lib/ice/profile";
import { createClient } from "@/lib/supabase/server";

export default async function OnboardingPreferencesPage() {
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

  const country = await getCountryByCode(countryCode);
  if (!country) {
    redirect(ONBOARDING_ROUTES.root);
  }

  const regionalFormat = await getRegionalFormat(
    countryCode,
    profile?.preferredLocale ?? undefined
  );

  return (
    <OnboardingPreferencesStep
      country={country}
      regionalFormat={regionalFormat}
      initialTimezone={profile?.timezone ?? undefined}
      initialCurrency={profile?.preferredCurrency ?? undefined}
      initialUnitSystem={profile?.unitSystem ?? undefined}
    />
  );
}
