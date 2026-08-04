"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface EvaluationRow {
  id: string;
  status: string;
  started_at: string;
  completed_at: string | null;
}

export function EvaluationStartPage() {
  const router = useRouter();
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
      router.push(`/evaluacion/${inProgress.id}`);
      return;
    }

    const res = await fetch("/api/evaluations", { method: "POST" });
    const json = await res.json();
    setStarting(false);
    if (!res.ok) {
      setError(json.error ?? "No se pudo iniciar");
      return;
    }
    router.push(`/evaluacion/${json.data.evaluationId}`);
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <h1 className="eval-heading mb-2 text-3xl text-[var(--foreground)]">
        Evaluación de bienestar
      </h1>
      <p className="mb-8 text-[var(--muted)]">
        Marca las señales que reconozcas en ti. Lenguaje sencillo, sin términos médicos.
        Tu progreso se guarda solo.
      </p>

      <button
        type="button"
        disabled={starting || loading}
        onClick={() => void startOrContinue()}
        className="mb-8 w-full rounded-full bg-[var(--primary)] py-3.5 font-medium text-white hover:bg-[var(--primary-hover)] disabled:opacity-60"
      >
        {starting
          ? "Iniciando…"
          : evaluations.some((e) => e.status === "in_progress")
            ? "Continuar evaluación"
            : "Comenzar evaluación"}
      </button>

      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      {evaluations.length > 0 && (
        <div>
          <h2 className="mb-3 text-sm font-medium text-[var(--muted)]">
            Historial reciente
          </h2>
          <ul className="space-y-2">
            {evaluations.map((e) => (
              <li key={e.id}>
                <Link
                  href={
                    e.status === "completed"
                      ? `/evaluacion/${e.id}/resultado`
                      : `/evaluacion/${e.id}`
                  }
                  className="block rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-3 text-sm hover:border-[var(--primary)]"
                >
                  <span className="font-medium">
                    {e.status === "completed" ? "Completada" : "En progreso"}
                  </span>
                  <span className="ml-2 text-[var(--muted)]">
                    {new Date(e.started_at).toLocaleDateString("es")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
