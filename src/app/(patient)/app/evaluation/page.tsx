import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";

import { PATIENT_ROUTES } from "@/config/routes";
import { EvaluationHub } from "@/design-system";
import { createClient } from "@/lib/supabase/server";

export default async function EvaluationHubPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const t = await getTranslations();

  return (
    <EvaluationHub
      biomagnetic={{
        title: t("evaluation.biomagnetic.title"),
        subtitle: t("evaluation.biomagnetic.subtitle"),
        duration: t("evaluation.biomagnetic.duration"),
        actionLabel: t("evaluation.biomagnetic.start"),
        href: PATIENT_ROUTES.evaluationBiomagnetic,
      }}
      dosha={{
        title: t("evaluation.dosha.title"),
        subtitle: t("evaluation.dosha.subtitle"),
        duration: t("evaluation.dosha.duration"),
        actionLabel: t("evaluation.dosha.start"),
        comingSoonLabel: t("evaluation.dosha.comingSoon"),
        enabled: false,
        href: PATIENT_ROUTES.evaluationDosha,
      }}
      disclaimer={t("compliance.disclaimer.evaluationHub")}
    />
  );
}
