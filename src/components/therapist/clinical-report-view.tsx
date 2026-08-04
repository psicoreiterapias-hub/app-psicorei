import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { THERAPIST_ROUTES } from "@/config/routes";
import {
  Badge,
  DisclaimerBanner,
  EmptyState,
  GlobalStateBanner,
  Surface,
  Text,
} from "@/design-system";
import type { ClinicalEvaluationReport } from "@/lib/therapist/clinical-data";

function formatScore(score: number): string {
  return `${Math.round(score * 100)}%`;
}

function formatDate(iso: string | null, locale: string): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

export async function ClinicalReportView({
  report,
  locale,
}: {
  report: ClinicalEvaluationReport;
  locale: string;
}) {
  const t = await getTranslations("therapist.clinical");

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-[var(--ps-space-6)]">
      <div className="flex flex-col gap-[var(--ps-space-3)]">
        <Link
          href={THERAPIST_ROUTES.evaluations}
          className="text-sm text-[color:var(--ps-semantic-text-secondary)] hover:underline"
        >
          {t("back")}
        </Link>
        <div className="flex flex-wrap items-center gap-[var(--ps-space-3)]">
          <Text variant="title">{t("title", { patient: report.patientLabel })}</Text>
          <Badge variant="clinical">{t("badge")}</Badge>
        </div>
        <Text
          variant="caption"
          className="text-[color:var(--ps-semantic-text-secondary)]"
        >
          {t("completedAt", { date: formatDate(report.completedAt, locale) })}
        </Text>
      </div>

      <Surface elevation={1} padding="md" className="flex flex-col gap-2">
        <Text variant="overline">{t("overallScore")}</Text>
        <Text variant="title">{formatScore(report.overallScore)}</Text>
        {report.inferenceVersion ? (
          <Text
            variant="caption"
            className="text-[color:var(--ps-semantic-text-secondary)]"
          >
            {t("engineVersion", { version: report.inferenceVersion })}
          </Text>
        ) : null}
      </Surface>

      {!report.inferenceAvailable ? (
        <EmptyState
          title={t("inferencePending.title")}
          description={t("inferencePending.body")}
        />
      ) : (
        <>
          <section className="flex flex-col gap-[var(--ps-space-3)]">
            <Text variant="subtitle">{t("patternsTitle")}</Text>
            {report.patterns.length === 0 ? (
              <Text
                variant="body"
                className="text-[color:var(--ps-semantic-text-secondary)]"
              >
                {t("patternsEmpty")}
              </Text>
            ) : (
              <div className="overflow-x-auto rounded-[var(--ps-radius-lg)] border border-[color:var(--ps-semantic-border-default)]">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead className="bg-[color:var(--ps-semantic-surface-subtle)]">
                    <tr>
                      <th className="px-4 py-3 font-medium">{t("table.pattern")}</th>
                      <th className="px-4 py-3 font-medium">{t("table.area")}</th>
                      <th className="px-4 py-3 font-medium">{t("table.score")}</th>
                      <th className="px-4 py-3 font-medium">{t("table.reference")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.patterns.map((pattern) => (
                      <tr
                        key={pattern.pattern_id}
                        className="border-t border-[color:var(--ps-semantic-border-default)]"
                      >
                        <td className="px-4 py-3">{pattern.slug}</td>
                        <td className="px-4 py-3">{pattern.wellness_area}</td>
                        <td className="px-4 py-3">{pattern.score.toFixed(2)}</td>
                        <td className="px-4 py-3 text-[color:var(--ps-semantic-text-secondary)]">
                          {pattern.internal_reference ?? "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="flex flex-col gap-[var(--ps-space-3)]">
            <Text variant="subtitle">{t("pairsTitle")}</Text>
            {report.pairs.length === 0 ? (
              <Text
                variant="body"
                className="text-[color:var(--ps-semantic-text-secondary)]"
              >
                {t("pairsEmpty")}
              </Text>
            ) : (
              <div className="overflow-x-auto rounded-[var(--ps-radius-lg)] border border-[color:var(--ps-semantic-border-default)]">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="bg-[color:var(--ps-semantic-surface-subtle)]">
                    <tr>
                      <th className="px-4 py-3 font-medium">{t("table.pair")}</th>
                      <th className="px-4 py-3 font-medium">{t("table.points")}</th>
                      <th className="px-4 py-3 font-medium">{t("table.duration")}</th>
                      <th className="px-4 py-3 font-medium">{t("table.notes")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.pairs.map((pair) => (
                      <tr
                        key={pair.id}
                        className="border-t border-[color:var(--ps-semantic-border-default)]"
                      >
                        <td className="px-4 py-3">{pair.pair_code ?? "—"}</td>
                        <td className="px-4 py-3">
                          {pair.point_a} · {pair.point_b}
                        </td>
                        <td className="px-4 py-3">
                          {pair.duration_minutes
                            ? t("durationMinutes", { minutes: pair.duration_minutes })
                            : "—"}
                        </td>
                        <td className="px-4 py-3 text-[color:var(--ps-semantic-text-secondary)]">
                          {pair.therapist_recommendations ?? pair.observations ?? "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {report.suggestProfessional ? (
        <GlobalStateBanner
          variant="warning"
          title={t("suggestProfessional")}
          message=""
        />
      ) : null}

      <DisclaimerBanner message={t("disclaimer")} storageKey="ps-clinical-disclaimer" />
    </div>
  );
}
