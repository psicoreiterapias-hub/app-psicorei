"use client";

import { useTranslations } from "next-intl";

import { PrivacyActionRow, Text } from "@/design-system";

export function PrivacySettingsView() {
  const t = useTranslations();

  return (
    <div className="flex flex-1 flex-col gap-[var(--ps-space-4)]">
      <Text variant="title">{t("settings.privacy.title")}</Text>
      <Text variant="body" color="muted">
        {t("settings.privacy.description")}
      </Text>

      <PrivacyActionRow
        title={t("settings.privacy.export")}
        description={t("settings.privacy.exportDescription")}
        actionLabel={t("settings.privacy.export")}
        disabled
      />

      <PrivacyActionRow
        title={t("settings.privacy.delete")}
        description={t("settings.privacy.deleteDescription")}
        actionLabel={t("settings.privacy.delete")}
        variant="danger"
        disabled
      />

      <Text variant="helper" color="muted">
        {t("settings.privacy.comingSoon")}
      </Text>
    </div>
  );
}
