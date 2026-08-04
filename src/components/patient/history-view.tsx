"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import { PATIENT_ROUTES } from "@/config/routes";
import { Chip, EmptyState, EvaluationTimeline, Text } from "@/design-system";
import type { PatientEvaluationSummary } from "@/lib/patient/wellness-data";

export interface HistoryViewProps {
  evaluations: PatientEvaluationSummary[];
}

type HistoryFilter = "all" | "biomagnetic" | "dosha";

export function HistoryView({ evaluations }: HistoryViewProps) {
  const t = useTranslations();
  const [filter, setFilter] = useState<HistoryFilter>("all");

  const filtered = useMemo(() => {
    if (filter === "all") return evaluations;
    return evaluations.filter((item) => item.type === filter);
  }, [evaluations, filter]);

  const completed = filtered.filter((item) => item.status === "completed");

  if (!completed.length) {
    return (
      <div className="flex flex-1 flex-col gap-[var(--ps-space-4)]">
        <FilterChips filter={filter} onChange={setFilter} t={t} />
        <EmptyState
          illustration="history"
          title={t("history.empty.title")}
          description={t("history.empty.body")}
          action={{
            label: t("history.empty.cta"),
            onClick: () => undefined,
          }}
        />
        <Link
          href={PATIENT_ROUTES.evaluation}
          className="text-center text-[length:0.875rem] text-[color:var(--ps-semantic-action-primary)] underline"
        >
          {t("history.empty.cta")}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-[var(--ps-space-4)]">
      <FilterChips filter={filter} onChange={setFilter} t={t} />
      <EvaluationTimeline
        items={completed.map((item) => ({
          id: item.id,
          dateLabel: item.completedAt
            ? new Date(item.completedAt).toLocaleDateString()
            : "—",
          typeLabel:
            item.type === "biomagnetic"
              ? t("history.types.biomagnetic")
              : t("history.types.dosha"),
          summary: t("history.itemSummary", {
            score: item.score ?? "—",
            signals: item.signalCount ?? 0,
          }),
          href: `${PATIENT_ROUTES.results}/${item.id}`,
        }))}
      />
      <Text variant="helper" color="muted">
        {t("compliance.disclaimer.dashboard")}
      </Text>
    </div>
  );
}

function FilterChips({
  filter,
  onChange,
  t,
}: {
  filter: HistoryFilter;
  onChange: (value: HistoryFilter) => void;
  t: ReturnType<typeof useTranslations>;
}) {
  const options: { id: HistoryFilter; label: string }[] = [
    { id: "all", label: t("history.filters.all") },
    { id: "biomagnetic", label: t("history.filters.biomagnetic") },
    { id: "dosha", label: t("history.filters.dosha") },
  ];

  return (
    <div className="flex flex-wrap gap-[var(--ps-space-2)]">
      {options.map((option) => (
        <Chip
          key={option.id}
          selected={filter === option.id}
          onToggle={() => onChange(option.id)}
        >
          {option.label}
        </Chip>
      ))}
    </div>
  );
}
