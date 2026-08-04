import { redirect } from "next/navigation";

import { OnboardingCountryStep } from "@/components/onboarding/onboarding-country-step";
import { listActiveCountries, listLocalesForCountry } from "@/lib/ice/countries";
import { getIceProfile } from "@/lib/ice/profile";
import { createClient } from "@/lib/supabase/server";

export default async function OnboardingCountryPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [countries, profile] = await Promise.all([
    listActiveCountries(),
    getIceProfile(user.id),
  ]);

  const localesByCountry: Record<
    string,
    Awaited<ReturnType<typeof listLocalesForCountry>>
  > = {};
  await Promise.all(
    countries.map(async (country) => {
      localesByCountry[country.code] = await listLocalesForCountry(country.code);
    })
  );

  return (
    <OnboardingCountryStep
      countries={countries}
      localesByCountry={localesByCountry}
      initialCountry={profile?.countryCode ?? undefined}
      initialLocale={profile?.preferredLocale ?? undefined}
    />
  );
}
