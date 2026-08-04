"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useMemo, useState, useTransition } from "react";

import { saveOnboardingPreferences } from "@/app/(onboarding)/onboarding/actions";
import { ONBOARDING_ROUTES } from "@/config/routes";
import {
  Button,
  Label,
  LocaleFormatPreview,
  OnboardingShell,
  Text,
} from "@/design-system";
import {
  formatSampleCurrency,
  formatSampleDate,
  formatSampleTime,
} from "@/lib/ice/format";
import type { IceCountry, IceRegionalFormat, UnitSystem } from "@/lib/ice/types";

export interface OnboardingPreferencesStepProps {
  country: IceCountry;
  regionalFormat: IceRegionalFormat;
  initialTimezone?: string;
  initialCurrency?: string;
  initialUnitSystem?: UnitSystem;
}

const TIMEZONE_OPTIONS = [
  "America/Mexico_City",
  "America/New_York",
  "America/La_Paz",
  "America/Bogota",
  "America/Santiago",
  "America/Buenos_Aires",
  "Europe/London",
  "Europe/Berlin",
  "Europe/Paris",
  "Europe/Rome",
];

export function OnboardingPreferencesStep({
  country,
  regionalFormat,
  initialTimezone,
  initialCurrency,
  initialUnitSystem,
}: OnboardingPreferencesStepProps) {
  const t = useTranslations();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [timezone, setTimezone] = useState(initialTimezone ?? country.defaultTimezone);
  const [currency, setCurrency] = useState(initialCurrency ?? country.defaultCurrency);
  const [unitSystem, setUnitSystem] = useState<UnitSystem>(
    initialUnitSystem ?? country.defaultUnitSystem
  );

  const preview = useMemo(() => {
    const now = new Date();
    return {
      date: formatSampleDate(regionalFormat.dateFormat, country.defaultLocale, now),
      time: formatSampleTime(regionalFormat.timeFormat, country.defaultLocale, now),
      currency: formatSampleCurrency(
        299,
        currency,
        regionalFormat.currencySymbol,
        country.defaultLocale
      ),
    };
  }, [country.defaultLocale, currency, regionalFormat]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    startTransition(async () => {
      const result = await saveOnboardingPreferences({
        timezone,
        preferredCurrency: currency,
        unitSystem,
      });

      if (result?.ok === false) {
        setError(result.message);
        return;
      }

      router.refresh();
    });
  }

  return (
    <OnboardingShell
      step={2}
      stepLabel={t("onboarding.stepLabel", { current: 2, total: 3 })}
      title={t("onboarding.regional.title")}
      footer={
        <div className="flex gap-[var(--ps-space-3)]">
          <Button variant="secondary" asChild className="flex-1">
            <Link href={ONBOARDING_ROUTES.root}>{t("common.back")}</Link>
          </Button>
          <Button
            type="submit"
            form="onboarding-preferences-form"
            loading={isPending}
            className="flex-1"
          >
            {t("common.continue")}
          </Button>
        </div>
      }
    >
      <form
        id="onboarding-preferences-form"
        onSubmit={handleSubmit}
        className="space-y-[var(--ps-space-6)]"
      >
        <div className="space-y-[var(--ps-space-2)]">
          <Label htmlFor="timezone">{t("onboarding.regional.timezoneLabel")}</Label>
          <select
            id="timezone"
            value={timezone}
            onChange={(event) => setTimezone(event.target.value)}
            className="w-full rounded-[var(--ps-radius-md)] border border-[color:var(--ps-semantic-border-default)] bg-[color:var(--ps-semantic-surface-default)] px-[var(--ps-space-4)] py-[var(--ps-space-3)]"
          >
            {TIMEZONE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option.replace("_", " ")}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-[var(--ps-space-2)]">
          <Label htmlFor="currency">{t("onboarding.regional.currencyLabel")}</Label>
          <select
            id="currency"
            value={currency}
            onChange={(event) => setCurrency(event.target.value)}
            className="w-full rounded-[var(--ps-radius-md)] border border-[color:var(--ps-semantic-border-default)] bg-[color:var(--ps-semantic-surface-default)] px-[var(--ps-space-4)] py-[var(--ps-space-3)]"
          >
            {[country.defaultCurrency, "USD", "EUR"]
              .filter((value, index, array) => array.indexOf(value) === index)
              .map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
          </select>
        </div>

        <fieldset className="space-y-[var(--ps-space-2)]">
          <legend>
            <Text variant="subtitle">{t("onboarding.regional.unitsLabel")}</Text>
          </legend>
          <label className="flex items-center gap-[var(--ps-space-2)]">
            <input
              type="radio"
              name="unit-system"
              value="metric"
              checked={unitSystem === "metric"}
              onChange={() => setUnitSystem("metric")}
            />
            <Text variant="body-sm">{t("onboarding.regional.metric")}</Text>
          </label>
          <label className="flex items-center gap-[var(--ps-space-2)]">
            <input
              type="radio"
              name="unit-system"
              value="imperial"
              checked={unitSystem === "imperial"}
              onChange={() => setUnitSystem("imperial")}
            />
            <Text variant="body-sm">{t("onboarding.regional.imperial")}</Text>
          </label>
        </fieldset>

        <LocaleFormatPreview
          title={t("onboarding.regional.previewTitle")}
          dateLabel={`Fecha: ${preview.date}`}
          timeLabel={`Hora: ${preview.time}`}
          currencyLabel={`Moneda: ${preview.currency}`}
        />

        {error ? (
          <Text variant="body-sm" color="error">
            {t("onboarding.errors.saveFailed")}
          </Text>
        ) : null}
      </form>
    </OnboardingShell>
  );
}
