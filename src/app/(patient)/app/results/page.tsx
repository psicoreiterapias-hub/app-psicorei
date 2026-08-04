import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";

import { PATIENT_ROUTES } from "@/config/routes";
import { Button, EmptyState, EvaluationTimeline, Text } from "@/design-system";
import { getPatientWellnessSnapshot } from "@/lib/patient/wellness-data";
import { createClient } from "@/lib/supabase/server";

export default async function PatientResultsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const t = await getTranslations();
  const snapshot = await getPatientWellnessSnapshot(user.id);
  const completed = snapshot.evaluations.filter((item) => item.status === "completed");

  if (!completed.length) {
    return (
      <div className="flex flex-1 flex-col gap-[var(--ps-space-4)]">
        <EmptyState
          illustration="results"
          title={t("results.empty.title")}
          description={t("results.empty.body")}
        />
        <Button asChild>
          <Link href={PATIENT_ROUTES.evaluation}>{t("results.empty.cta")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-[var(--ps-space-4)]">
      <Text variant="title">{t("results.title")}</Text>
      <Text variant="body" color="muted">
        {t("results.subtitle")}
      </Text>
      <EvaluationTimeline
        items={completed.map((item) => ({
          id: item.id,
          dateLabel: item.completedAt
            ? new Date(item.completedAt).toLocaleDateString()
            : "—",
          typeLabel: t("history.types.biomagnetic"),
          summary: t("history.itemSummary", {
            score: item.score ?? "—",
            signals: item.signalCount ?? 0,
          }),
          href: `${PATIENT_ROUTES.results}/${item.id}`,
        }))}
      />
    </div>
  );
}
