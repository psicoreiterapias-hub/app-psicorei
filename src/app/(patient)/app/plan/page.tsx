import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";

import { PATIENT_ROUTES } from "@/config/routes";
import { Button, EmptyState, PlanRecommendationCard, Text } from "@/design-system";
import { getPatientWellnessSnapshot } from "@/lib/patient/wellness-data";
import { createClient } from "@/lib/supabase/server";

export default async function PatientPlanPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const t = await getTranslations();
  const snapshot = await getPatientWellnessSnapshot(user.id);

  if (!snapshot.hasData || !snapshot.recommendations.length) {
    return (
      <div className="flex flex-1 flex-col gap-[var(--ps-space-4)]">
        <Text variant="title">{t("plan.title")}</Text>
        <Text variant="body" color="muted">
          {t("plan.intro")}
        </Text>
        <EmptyState
          illustration="default"
          title={t("plan.empty.title")}
          description={t("plan.empty.body")}
        />
        <Button asChild variant="secondary">
          <Link href={PATIENT_ROUTES.evaluation}>{t("plan.emptyCta")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-[var(--ps-space-4)]">
      <Text variant="title">{t("plan.title")}</Text>
      <Text variant="body" color="muted">
        {t("plan.intro")}
      </Text>
      <div className="space-y-[var(--ps-space-3)]">
        {snapshot.recommendations.map((rec, index) => (
          <PlanRecommendationCard
            key={`${rec.title}-${index}`}
            emoji={rec.emoji}
            title={rec.title}
            body={rec.body}
            disclaimer={t("compliance.disclaimer.dashboard")}
          />
        ))}
      </div>
      <Button asChild variant="secondary">
        <Link href={PATIENT_ROUTES.evaluation}>{t("plan.exploreEvaluation")}</Link>
      </Button>
    </div>
  );
}
