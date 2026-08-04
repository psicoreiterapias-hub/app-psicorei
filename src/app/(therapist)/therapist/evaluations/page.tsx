import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { THERAPIST_ROUTES } from "@/config/routes";
import { EmptyState, Surface, Text } from "@/design-system";
import { getIceProfile } from "@/lib/ice/profile";
import { listClinicalEvaluations } from "@/lib/therapist/clinical-data";
import { createClient } from "@/lib/supabase/server";

function formatDate(iso: string | null, locale: string): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(new Date(iso));
}

export default async function TherapistEvaluationsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const t = await getTranslations("therapist.evaluations");
  const profile = user ? await getIceProfile(user.id) : null;
  const locale = profile?.preferredLocale ?? profile?.locale ?? "es";

  const evaluations = await listClinicalEvaluations(supabase);

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-[var(--ps-space-6)]">
      <Text variant="title">{t("title")}</Text>
      <Text variant="body" className="text-[color:var(--ps-semantic-text-secondary)]">
        {t("subtitle")}
      </Text>

      {evaluations.length === 0 ? (
        <EmptyState title={t("empty.title")} description={t("empty.body")} />
      ) : (
        <ul className="flex flex-col gap-[var(--ps-space-3)]">
          {evaluations.map((item) => (
            <li key={item.evaluationId}>
              <Link href={THERAPIST_ROUTES.evaluationDetail(item.evaluationId)}>
                <Surface
                  elevation={1}
                  padding="md"
                  className="transition-shadow hover:shadow-[var(--ps-shadow-2)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <Text variant="subtitle">{item.patientLabel}</Text>
                      <Text
                        variant="caption"
                        className="text-[color:var(--ps-semantic-text-secondary)]"
                      >
                        {formatDate(item.completedAt, locale)}
                      </Text>
                    </div>
                    <div className="text-right">
                      <Text variant="subtitle">
                        {t("score", { score: Math.round(item.overallScore * 100) })}
                      </Text>
                      <Text
                        variant="caption"
                        className="text-[color:var(--ps-semantic-text-secondary)]"
                      >
                        {item.inferenceAvailable
                          ? t("patternsCount", { count: item.patternCount })
                          : t("inferencePending")}
                      </Text>
                    </div>
                  </div>
                </Surface>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
