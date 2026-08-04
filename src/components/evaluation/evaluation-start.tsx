"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { BIOMagnetic_EVAL_ROUTES } from "@/config/routes";
import { Button, Surface, Text } from "@/design-system";

interface EvaluationRow {
  id: string;
  status: string;
  started_at: string;
  completed_at: string | null;
}

export function EvaluationStartPage() {
  const router = useRouter();
  const t = useTranslations("evaluation.start");
  const [evaluations, setEvaluations] = useState<EvaluationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/evaluations")
      .then((r) => r.json())
      .then((json) => {
        setEvaluations(json.data ?? []);
        setLoading(false);
      });
  }, []);

  async function startOrContinue() {
    setStarting(true);
    setError("");
    const inProgress = evaluations.find((e) => e.status === "in_progress");
    if (inProgress) {
      router.push(BIOMagnetic_EVAL_ROUTES.wizard(inProgress.id));
      return;
    }

    const res = await fetch("/api/evaluations", { method: "POST" });
    const json = await res.json();
    setStarting(false);
    if (!res.ok) {
      setError(json.error ?? t("error"));
      return;
    }
    router.push(BIOMagnetic_EVAL_ROUTES.wizard(json.data.evaluationId));
  }

  const hasInProgress = evaluations.some((e) => e.status === "in_progress");

  return (
    <div className="flex flex-1 flex-col gap-[var(--ps-space-6)]">
      <div className="space-y-[var(--ps-space-2)]">
        <Text variant="title">{t("title")}</Text>
        <Text variant="body" color="muted">
          {t("subtitle")}
        </Text>
      </div>

      <Button
        type="button"
        disabled={starting || loading}
        loading={starting}
        className="w-full"
        onClick={() => void startOrContinue()}
      >
        {hasInProgress ? t("continue") : t("begin")}
      </Button>

      {error ? (
        <Text variant="body-sm" color="error">
          {error}
        </Text>
      ) : null}

      {evaluations.length > 0 ? (
        <div className="space-y-[var(--ps-space-3)]">
          <Text variant="overline" color="muted">
            {t("recentHistory")}
          </Text>
          <ul className="space-y-[var(--ps-space-2)]">
            {evaluations.map((e) => (
              <li key={e.id}>
                <Link
                  href={
                    e.status === "completed"
                      ? BIOMagnetic_EVAL_ROUTES.result(e.id)
                      : BIOMagnetic_EVAL_ROUTES.wizard(e.id)
                  }
                >
                  <Surface
                    elevation={1}
                    padding="sm"
                    className="transition-colors hover:border-[color:var(--ps-semantic-action-primary)]"
                  >
                    <Text variant="body-sm" className="font-medium">
                      {e.status === "completed"
                        ? t("statusCompleted")
                        : t("statusInProgress")}
                    </Text>
                    <Text variant="helper" color="muted">
                      {new Date(e.started_at).toLocaleDateString()}
                    </Text>
                  </Surface>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
