import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";

import { SignOutButton } from "@/components/patient/sign-out-button";
import { PATIENT_ROUTES } from "@/config/routes";
import { SettingsRow, SettingsSection, Text } from "@/design-system";
import { getIceProfile } from "@/lib/ice/profile";
import { createClient } from "@/lib/supabase/server";

export default async function PatientSettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [profile, t] = await Promise.all([getIceProfile(user.id), getTranslations()]);

  return (
    <div className="flex flex-1 flex-col gap-[var(--ps-space-6)]">
      <Text variant="title">{t("settings.title")}</Text>

      <SettingsSection title={t("settings.sections.account")}>
        <SettingsRow
          label={t("settings.account.email")}
          value={user.email ?? "—"}
          icon="user"
        />
        <SettingsRow
          label={t("settings.account.password")}
          value="••••••••"
          icon="lock"
        />
      </SettingsSection>

      <SettingsSection title={t("settings.sections.regional")}>
        <SettingsRow
          label={t("settings.regional.country")}
          value={profile?.countryCode ?? "—"}
          icon="globe"
        />
        <SettingsRow
          label={t("settings.regional.language")}
          value={profile?.preferredLocale ?? profile?.locale ?? "—"}
        />
        <SettingsRow
          label={t("settings.regional.timezone")}
          value={profile?.timezone ?? "—"}
        />
        <SettingsRow
          label={t("settings.regional.currency")}
          value={profile?.preferredCurrency ?? "—"}
        />
        <SettingsRow
          label={t("settings.regional.units")}
          value={profile?.unitSystem ?? "—"}
        />
      </SettingsSection>

      <SettingsSection title={t("settings.sections.privacy")}>
        <SettingsRow
          label={t("settings.privacy.link")}
          href={PATIENT_ROUTES.settingsPrivacy}
          icon="shield"
        />
      </SettingsSection>

      <SignOutButton />
    </div>
  );
}
