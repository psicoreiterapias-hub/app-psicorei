"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Pattern = {
  id: string;
  internal_reference: string | null;
  wellness_area: string;
  user_description: string;
  priority_weight: number;
  therapist_notes: string | null;
};

type Symptom = {
  id: string;
  label_user: string;
  label_internal: string | null;
  category: string | null;
  aliases: string[];
};

type Pair = {
  id: string;
  pattern_id: string;
  pair_code: string | null;
  point_a: string;
  point_b: string;
  duration_minutes: number | null;
  observations: string | null;
  therapist_recommendations: string | null;
};

type BatchDetail = {
  batch: {
    id: string;
    source_filename: string;
    status: string;
    extraction_model: string | null;
  };
  symptoms: Symptom[];
  patterns: Pattern[];
  pairs: Pair[];
};

export function BatchReviewPanel({ batchId }: { batchId: string }) {
  const router = useRouter();
  const [data, setData] = useState<BatchDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [expandedPattern, setExpandedPattern] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/knowledge/batches/${batchId}`);
    const json = await res.json();
    if (res.ok) setData(json.data);
    setLoading(false);
  }, [batchId]);

  useEffect(() => {
    load();
  }, [load]);

  async function savePattern(pattern: Pattern) {
    setSaving(true);
    const res = await fetch(`/api/admin/knowledge/patterns/${pattern.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pattern),
    });
    setSaving(false);
    if (res.ok) setMessage("Patrón guardado");
    else setMessage("Error al guardar");
  }

  async function savePair(pair: Pair) {
    setSaving(true);
    const res = await fetch(`/api/admin/knowledge/pairs/${pair.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pair),
    });
    setSaving(false);
    if (res.ok) setMessage("Par biomagnético guardado");
    else setMessage("Error al guardar");
  }

  async function saveSymptom(symptom: Symptom) {
    setSaving(true);
    const res = await fetch(`/api/admin/knowledge/symptoms/${symptom.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...symptom,
        aliases: symptom.aliases,
      }),
    });
    setSaving(false);
    if (res.ok) setMessage("Síntoma guardado");
    else setMessage("Error al guardar");
  }

  async function handlePublish() {
    if (!confirm("¿Publicar esta importación en la Base de Conocimiento oficial?")) {
      return;
    }
    setPublishing(true);
    const res = await fetch(`/api/admin/knowledge/batches/${batchId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "publish" }),
    });
    const json = await res.json();
    setPublishing(false);
    if (res.ok) {
      setMessage("Publicado correctamente");
      router.refresh();
      load();
    } else {
      setMessage(json.error ?? "Error al publicar");
    }
  }

  async function handleReject() {
    const notes = prompt("Motivo del rechazo (opcional):");
    const res = await fetch(`/api/admin/knowledge/batches/${batchId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reject", notes }),
    });
    if (res.ok) {
      router.push("/admin/knowledge");
    }
  }

  if (loading) return <p className="text-[var(--muted)]">Cargando revisión…</p>;
  if (!data) return <p className="text-red-600">No se encontró el lote.</p>;

  const { batch, patterns, symptoms, pairs } = data;
  const canPublish = batch.status === "review";

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link
            href="/admin/knowledge"
            className="text-sm text-[var(--muted)] hover:text-[var(--foreground)]"
          >
            ← Volver
          </Link>
          <h1 className="text-2xl font-semibold mt-2">{batch.source_filename}</h1>
          <p className="text-sm text-[var(--muted)] mt-1">
            {symptoms.length} síntomas · {patterns.length} patrones ·{" "}
            {pairs.length} pares biomagnéticos
            {batch.extraction_model && ` · Modelo: ${batch.extraction_model}`}
          </p>
        </div>

        {canPublish && (
          <div className="flex gap-2">
            <button
              onClick={handleReject}
              className="px-4 py-2 border border-[var(--border)] rounded-lg text-sm hover:bg-gray-50"
            >
              Rechazar
            </button>
            <button
              onClick={handlePublish}
              disabled={publishing}
              className="px-4 py-2 bg-[var(--primary)] text-white rounded-lg text-sm hover:bg-[var(--primary-hover)] disabled:opacity-50"
            >
              {publishing ? "Publicando…" : "Aprobar y publicar"}
            </button>
          </div>
        )}
      </div>

      {message && (
        <div className="p-3 bg-green-50 text-green-800 text-sm rounded-lg">
          {message}
        </div>
      )}

      <section className="bg-white border border-[var(--border)] rounded-xl p-6">
        <h2 className="font-medium mb-4">Síntomas ({symptoms.length})</h2>
        <div className="space-y-4">
          {symptoms.map((symptom) => (
            <SymptomEditor
              key={symptom.id}
              symptom={symptom}
              onSave={saveSymptom}
              disabled={saving}
            />
          ))}
        </div>
      </section>

      <section className="bg-white border border-[var(--border)] rounded-xl p-6">
        <h2 className="font-medium mb-4">
          Patrones / problemas del manual ({patterns.length})
        </h2>
        <div className="space-y-3">
          {patterns.map((pattern) => {
            const patternPairs = pairs.filter((p) => p.pattern_id === pattern.id);
            const isOpen = expandedPattern === pattern.id;

            return (
              <div
                key={pattern.id}
                className="border border-[var(--border)] rounded-lg overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() =>
                    setExpandedPattern(isOpen ? null : pattern.id)
                  }
                  className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 flex justify-between items-center"
                >
                  <span className="font-medium text-sm">
                    {pattern.internal_reference ?? pattern.wellness_area}
                  </span>
                  <span className="text-xs text-[var(--muted)]">
                    {patternPairs.length} pares · {pattern.wellness_area}
                  </span>
                </button>

                {isOpen && (
                  <div className="p-4 space-y-4">
                    <PatternEditor
                      pattern={pattern}
                      onSave={savePattern}
                      disabled={saving}
                    />

                    {patternPairs.map((pair) => (
                      <PairEditor
                        key={pair.id}
                        pair={pair}
                        onSave={savePair}
                        disabled={saving}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function SymptomEditor({
  symptom,
  onSave,
  disabled,
}: {
  symptom: Symptom;
  onSave: (s: Symptom) => void;
  disabled: boolean;
}) {
  const [local, setLocal] = useState(symptom);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 bg-gray-50 rounded-lg">
      <input
        value={local.label_user}
        onChange={(e) => setLocal({ ...local, label_user: e.target.value })}
        className="border border-[var(--border)] rounded px-2 py-1.5 text-sm"
        placeholder="Label usuario"
      />
      <input
        value={local.label_internal ?? ""}
        onChange={(e) => setLocal({ ...local, label_internal: e.target.value })}
        className="border border-[var(--border)] rounded px-2 py-1.5 text-sm"
        placeholder="Referencia interna"
      />
      <div className="flex gap-2">
        <input
          value={local.category ?? ""}
          onChange={(e) => setLocal({ ...local, category: e.target.value })}
          className="flex-1 border border-[var(--border)] rounded px-2 py-1.5 text-sm"
          placeholder="Categoría"
        />
        <button
          onClick={() => onSave(local)}
          disabled={disabled}
          className="px-3 py-1.5 text-xs bg-[var(--primary)] text-white rounded disabled:opacity-50"
        >
          Guardar
        </button>
      </div>
    </div>
  );
}

function PatternEditor({
  pattern,
  onSave,
  disabled,
}: {
  pattern: Pattern;
  onSave: (p: Pattern) => void;
  disabled: boolean;
}) {
  const [local, setLocal] = useState(pattern);

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-[var(--muted)]">
        Problema de salud (manual — solo terapeuta)
      </label>
      <input
        value={local.internal_reference ?? ""}
        onChange={(e) =>
          setLocal({ ...local, internal_reference: e.target.value })
        }
        className="w-full border border-[var(--border)] rounded px-2 py-1.5 text-sm"
      />
      <label className="block text-xs font-medium text-[var(--muted)]">
        Área de bienestar (usuario)
      </label>
      <input
        value={local.wellness_area}
        onChange={(e) => setLocal({ ...local, wellness_area: e.target.value })}
        className="w-full border border-[var(--border)] rounded px-2 py-1.5 text-sm"
      />
      <label className="block text-xs font-medium text-[var(--muted)]">
        Descripción para usuario
      </label>
      <textarea
        value={local.user_description}
        onChange={(e) =>
          setLocal({ ...local, user_description: e.target.value })
        }
        rows={2}
        className="w-full border border-[var(--border)] rounded px-2 py-1.5 text-sm"
      />
      <label className="block text-xs font-medium text-[var(--muted)]">
        Observaciones terapeuta
      </label>
      <textarea
        value={local.therapist_notes ?? ""}
        onChange={(e) =>
          setLocal({ ...local, therapist_notes: e.target.value })
        }
        rows={2}
        className="w-full border border-[var(--border)] rounded px-2 py-1.5 text-sm"
      />
      <button
        onClick={() => onSave(local)}
        disabled={disabled}
        className="px-3 py-1.5 text-xs bg-[var(--primary)] text-white rounded disabled:opacity-50"
      >
        Guardar patrón
      </button>
    </div>
  );
}

function PairEditor({
  pair,
  onSave,
  disabled,
}: {
  pair: Pair;
  onSave: (p: Pair) => void;
  disabled: boolean;
}) {
  const [local, setLocal] = useState(pair);

  return (
    <div className="ml-4 p-3 border-l-2 border-[var(--primary)] bg-white space-y-2">
      <p className="text-xs font-medium text-[var(--muted)]">Par biomagnético</p>
      <div className="grid grid-cols-2 gap-2">
        <input
          value={local.point_a}
          onChange={(e) => setLocal({ ...local, point_a: e.target.value })}
          className="border border-[var(--border)] rounded px-2 py-1.5 text-sm"
          placeholder="Punto A"
        />
        <input
          value={local.point_b}
          onChange={(e) => setLocal({ ...local, point_b: e.target.value })}
          className="border border-[var(--border)] rounded px-2 py-1.5 text-sm"
          placeholder="Punto B"
        />
      </div>
      <textarea
        value={local.observations ?? ""}
        onChange={(e) => setLocal({ ...local, observations: e.target.value })}
        rows={2}
        className="w-full border border-[var(--border)] rounded px-2 py-1.5 text-sm"
        placeholder="Observaciones"
      />
      <textarea
        value={local.therapist_recommendations ?? ""}
        onChange={(e) =>
          setLocal({ ...local, therapist_recommendations: e.target.value })
        }
        rows={2}
        className="w-full border border-[var(--border)] rounded px-2 py-1.5 text-sm"
        placeholder="Recomendaciones terapeuta"
      />
      <button
        onClick={() => onSave(local)}
        disabled={disabled}
        className="px-3 py-1.5 text-xs bg-[var(--primary)] text-white rounded disabled:opacity-50"
      >
        Guardar par
      </button>
    </div>
  );
}
