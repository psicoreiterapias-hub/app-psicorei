"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useMemo, useState, useTransition } from "react";

import { saveOnboardingCountry } from "@/app/(onboarding)/onboarding/actions";
import { Button, CountrySelector, Label, OnboardingShell, Text } from "@/design-system";
import type { IceCountry, IceLocaleOption } from "@/lib/ice/types";
import { countryCodeToFlag } from "@/lib/ice/format";

export interface OnboardingCountryStepProps {
  countries: IceCountry[];
  localesByCountry: Record<string, IceLocaleOption[]>;
  initialCountry?: string;
  initialLocale?: string;
}

export function OnboardingCountryStep({
  countries,
  localesByCountry,
  initialCountry,
  initialLocale,
}: OnboardingCountryStepProps) {
  const t = useTranslations();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const defaultCountry = initialCountry ?? countries[0]?.code ?? "MX";
  const [countryCode, setCountryCode] = useState(defaultCountry);
  const localeOptions = localesByCountry[countryCode] ?? [];
  const defaultLocale =
    initialLocale ??
    localeOptions.find((option) => option.isDefault)?.code ??
    localeOptions[0]?.code ??
    "es";
  const [localeCode, setLocaleCode] = useState(defaultLocale);

  const countryOptions = useMemo(
    () =>
      countries.map((country) => ({
        code: country.code,
        label: t(`countries.${country.code}` as "countries.MX"),
        flag: countryCodeToFlag(country.code),
      })),
    [countries, t]
  );

  function handleCountryChange(nextCountry: string) {
    setCountryCode(nextCountry);
    const nextLocales = localesByCountry[nextCountry] ?? [];
    const nextDefault =
      nextLocales.find((option) => option.isDefault)?.code ??
      nextLocales[0]?.code ??
      "es";
    setLocaleCode(nextDefault);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    startTransition(async () => {
      const result = await saveOnboardingCountry({
        countryCode,
        preferredLocale: localeCode,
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
      step={1}
      stepLabel={t("onboarding.stepLabel", { current: 1, total: 3 })}
      title={t("onboarding.country.title")}
      description={t("onboarding.country.hint")}
      footer={
        <Button
          type="submit"
          form="onboarding-country-form"
          loading={isPending}
          className="w-full"
        >
          {t("common.continue")}
        </Button>
      }
    >
      <form
        id="onboarding-country-form"
        onSubmit={handleSubmit}
        className="space-y-[var(--ps-space-6)]"
      >
        <CountrySelector
          label={t("onboarding.country.countryLabel")}
          value={countryCode}
          countries={countryOptions}
          onChange={handleCountryChange}
        />

        <div className="space-y-[var(--ps-space-2)]">
          <Label htmlFor="preferred-locale">
            {t("onboarding.country.languageLabel")}
          </Label>
          <select
            id="preferred-locale"
            value={localeCode}
            onChange={(event) => setLocaleCode(event.target.value)}
            className="w-full rounded-[var(--ps-radius-md)] border border-[color:var(--ps-semantic-border-default)] bg-[color:var(--ps-semantic-surface-default)] px-[var(--ps-space-4)] py-[var(--ps-space-3)]"
          >
            {localeOptions.map((option) => (
              <option key={option.code} value={option.code}>
                {option.label}
              </option>
            ))}
          </select>
          <Text variant="helper" color="muted">
            {t("onboarding.country.detectedHint")}
          </Text>
        </div>

        {error ? (
          <Text variant="body-sm" color="error">
            {t("onboarding.errors.saveFailed")}
          </Text>
        ) : null}
      </form>
    </OnboardingShell>
  );
}
