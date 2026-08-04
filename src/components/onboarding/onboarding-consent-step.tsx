"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";

import { completeOnboarding } from "@/app/(onboarding)/onboarding/actions";
import { ONBOARDING_ROUTES } from "@/config/routes";
import {
  Button,
  ConsentChecklist,
  LegalDocumentViewer,
  OnboardingShell,
  Text,
} from "@/design-system";

export interface OnboardingConsentStepProps {
  disclaimerText: string;
  legalDocumentText?: string;
}

export function OnboardingConsentStep({
  disclaimerText,
  legalDocumentText,
}: OnboardingConsentStepProps) {
  const t = useTranslations();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [dataProcessing, setDataProcessing] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [analytics, setAnalytics] = useState(false);

  const canSubmit = terms && privacy && dataProcessing;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    startTransition(async () => {
      const result = await completeOnboarding({
        terms,
        privacy,
        dataProcessing,
        marketing,
        analytics,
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
      step={3}
      stepLabel={t("onboarding.stepLabel", { current: 3, total: 3 })}
      title={t("onboarding.consent.title")}
      footer={
        <div className="space-y-[var(--ps-space-3)]">
          <Button
            type="submit"
            form="onboarding-consent-form"
            loading={isPending}
            disabled={!canSubmit}
            className="w-full"
          >
            {t("onboarding.consent.submit")}
          </Button>
          <Button variant="secondary" asChild className="w-full">
            <Link href={ONBOARDING_ROUTES.preferences}>{t("common.back")}</Link>
          </Button>
        </div>
      }
    >
      <form
        id="onboarding-consent-form"
        onSubmit={handleSubmit}
        className="space-y-[var(--ps-space-6)]"
      >
        <LegalDocumentViewer
          title={t("onboarding.consent.title")}
          content={legalDocumentText ?? t("onboarding.consent.legalPlaceholder")}
        />

        <ConsentChecklist
          items={[
            {
              id: "terms",
              label: t("onboarding.consent.terms"),
              required: true,
              checked: terms,
              onChange: setTerms,
            },
            {
              id: "privacy",
              label: t("onboarding.consent.privacy"),
              required: true,
              checked: privacy,
              onChange: setPrivacy,
            },
            {
              id: "data-processing",
              label: t("onboarding.consent.dataProcessing"),
              required: true,
              checked: dataProcessing,
              onChange: setDataProcessing,
            },
            {
              id: "marketing",
              label: t("onboarding.consent.marketing"),
              checked: marketing,
              onChange: setMarketing,
            },
            {
              id: "analytics",
              label: t("onboarding.consent.analytics"),
              checked: analytics,
              onChange: setAnalytics,
            },
          ]}
        />

        <div className="rounded-[var(--ps-radius-md)] border border-[color:var(--ps-semantic-border-default)] bg-[color:var(--ps-semantic-background-subtle)] p-[var(--ps-space-3)]">
          <Text variant="helper" color="muted">
            {disclaimerText}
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
