import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";

import { EmptyState } from "@/design-system";
import { createClient } from "@/lib/supabase/server";

export default async function EvaluationDoshaPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const t = await getTranslations();

  return (
    <EmptyState
      illustration="default"
      title={t("evaluation.dosha.title")}
      description={t("evaluation.dosha.comingSoon")}
    />
  );
}
