import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { notFound, redirect } from "next/navigation";

import { PATIENT_ROUTES } from "@/config/routes";
import {
  AreaAttentionList,
  Button,
  GlobalStateBanner,
  Text,
  WellnessScoreRing,
} from "@/design-system";
import { getPatientWellnessSnapshot } from "@/lib/patient/wellness-data";
import { createClient } from "@/lib/supabase/server";

export default async function PatientResultDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const t = await getTranslations();
  const snapshot = await getPatientWellnessSnapshot(user.id);
  const evaluation = snapshot.evaluations.find((item) => item.id === id);

  if (!evaluation || evaluation.status !== "completed") {
    notFound();
  }

  const areaItems = snapshot.areas.map((area) => ({
    id: area.id,
    label: area.label,
    level: area.level,
  }));

  return (
    <div className="flex flex-1 flex-col gap-[var(--ps-space-4)]">
      <GlobalStateBanner
        variant="info"
        title={t("compliance.disclaimer.dashboard")}
        message=""
      />
      <Text variant="title">{t("results.detail.title")}</Text>
      <WellnessScoreRing
        score={evaluation.score ?? 0}
        label={t("results.detail.scoreLabel")}
      />
      <AreaAttentionList title={t("results.detail.areasTitle")} items={areaItems} />
      <Button asChild className="w-full">
        <Link href={PATIENT_ROUTES.plan}>{t("results.detail.viewPlan")}</Link>
      </Button>
    </div>
  );
}
