"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { PATIENT_ROUTES } from "@/config/routes";
import {
  AreaAttentionList,
  Button,
  DisclaimerBanner,
  EmptyState,
  NavActionCard,
  Surface,
  Text,
  WellnessScoreRing,
} from "@/design-system";
import type { WellnessAreaLevel } from "@/lib/patient/wellness-data";

export interface DashboardViewProps {
  displayName: string;
  snapshot: {
    hasData: boolean;
    overallScore: number | null;
    lastEvaluationLabel: string | null;
    areas: WellnessAreaLevel[];
  };
  doshaEnabled?: boolean;
}

export function DashboardView({
  displayName,
  snapshot,
  doshaEnabled = false,
}: DashboardViewProps) {
  const t = useTranslations();

  const areaItems = snapshot.areas.map((area) => ({
    id: area.id,
    label:
      area.label === "digestion" || area.label === "energy" || area.label === "rest"
        ? t(`dashboard.areas.${area.label}` as "dashboard.areas.digestion")
        : area.label,
    level: area.level,
  }));

  if (!snapshot.hasData) {
    return (
      <div className="flex flex-1 flex-col gap-[var(--ps-space-4)]">
        <DisclaimerBanner message={t("compliance.disclaimer.dashboard")} />
        <EmptyState
          illustration="default"
          title={t("dashboard.empty.title")}
          description={t("dashboard.empty.body")}
          action={{
            label: t("dashboard.empty.cta"),
            onClick: () => undefined,
          }}
        />
        <Button asChild className="w-full">
          <Link href={PATIENT_ROUTES.evaluation}>{t("dashboard.empty.cta")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-[var(--ps-space-4)] md:grid md:grid-cols-2 md:gap-[var(--ps-space-6)]">
      <div className="flex flex-col gap-[var(--ps-space-4)] md:col-span-2">
        <DisclaimerBanner message={t("compliance.disclaimer.dashboard")} />
        <Text variant="body" color="muted">
          {t("dashboard.greeting", { name: displayName })}
        </Text>
      </div>

      <WellnessScoreRing
        score={snapshot.overallScore ?? 0}
        label={t("dashboard.wellnessScore")}
        {...(snapshot.lastEvaluationLabel
          ? {
              subtitle: t("dashboard.lastEvaluation", {
                when: snapshot.lastEvaluationLabel,
              }),
            }
          : {})}
        className="md:col-span-1"
      />

      <Surface
        elevation={1}
        padding="sm"
        className="space-y-[var(--ps-space-3)] md:col-span-1"
      >
        <Text variant="overline" color="muted">
          {t("dashboard.nextActionTitle")}
        </Text>
        <Text variant="body-sm">{t("dashboard.nextActionBody")}</Text>
        <Button asChild size="sm">
          <Link href={PATIENT_ROUTES.evaluation}>{t("dashboard.goToEvaluation")}</Link>
        </Button>
      </Surface>

      <AreaAttentionList items={areaItems} className="md:col-span-2" />

      <div className="flex flex-col gap-[var(--ps-space-3)] md:col-span-2">
        <NavActionCard
          icon="clipboardList"
          title={t("dashboard.myPlan")}
          href={PATIENT_ROUTES.plan}
        />
        <NavActionCard
          icon="moon"
          title={t("dashboard.dosha")}
          href={PATIENT_ROUTES.evaluationDosha}
          locked={!doshaEnabled}
        />
      </div>
    </div>
  );
}
