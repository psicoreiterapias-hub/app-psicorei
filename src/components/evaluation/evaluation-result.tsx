"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { PATIENT_ROUTES } from "@/config/routes";

export function EvaluationResultPage({ evaluationId }: { evaluationId: string }) {
  const [data, setData] = useState<{
    result: {
      overall_score: number;
      wellness_areas: {
        section_label: string;
        score: number;
        symptom_count: number;
      }[];
      suggest_professional: boolean;
      disclaimer: string;
    } | null;
  } | null>(null);

  useEffect(() => {
    fetch(`/api/evaluations/${evaluationId}`)
      .then((r) => r.json())
      .then((json) => setData(json.data));
  }, [evaluationId]);

  if (!data?.result) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-[var(--muted)]">
        Cargando resultados…
      </div>
    );
  }

  const { result } = data;

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <h1 className="mb-2 text-2xl font-semibold text-[var(--primary)]">
        Resultados preliminares
      </h1>
      <p className="mb-6 text-sm text-[var(--muted)]">{result.disclaimer}</p>

      <div className="mb-8 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 text-center">
        <p className="text-sm text-[var(--muted)]">Indicador general</p>
        <p className="text-4xl font-bold text-[var(--primary)]">
          {Math.round(result.overall_score * 100)}%
        </p>
      </div>

      {result.wellness_areas?.length > 0 && (
        <div className="mb-8">
          <h2 className="mb-3 font-medium">Secciones con señales reportadas</h2>
          <ul className="space-y-2">
            {result.wellness_areas.map((a) => (
              <li
                key={a.section_label}
                className="flex justify-between rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-3 text-sm"
              >
                <span>{a.section_label}</span>
                <span className="text-[var(--muted)]">{a.symptom_count} señales</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.suggest_professional && (
        <p className="mb-6 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Se recomienda consultar con un profesional de salud para orientación
          adicional.
        </p>
      )}

      <Link
        href={PATIENT_ROUTES.evaluation}
        className="block rounded-xl bg-[var(--primary)] py-3 text-center font-medium text-white hover:bg-[var(--primary-hover)]"
      >
        Volver al inicio
      </Link>
    </div>
  );
}
