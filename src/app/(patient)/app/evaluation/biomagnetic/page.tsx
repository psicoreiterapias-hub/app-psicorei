import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";

import { BIOMagnetic_EVAL_ROUTES } from "@/config/routes";
import { Button, Surface, Text } from "@/design-system";
import { createClient } from "@/lib/supabase/server";

export default async function EvaluationBiomagneticPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const t = await getTranslations();

  return (
    <div className="flex flex-1 flex-col gap-[var(--ps-space-4)]">
      <Surface elevation={1} padding="md" className="space-y-[var(--ps-space-4)]">
        <Text variant="subtitle">{t("evaluation.biomagneticDisclaimer.title")}</Text>
        <Text variant="body-sm" color="muted">
          {t("evaluation.biomagneticDisclaimer.body")}
        </Text>
        <Text variant="helper" color="muted">
          {t("compliance.disclaimer.core")}
        </Text>
        <Button asChild className="w-full">
          <Link href={BIOMagnetic_EVAL_ROUTES.start}>
            {t("evaluation.biomagneticDisclaimer.continue")}
          </Link>
        </Button>
      </Surface>
    </div>
  );
}
