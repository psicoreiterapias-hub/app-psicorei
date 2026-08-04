"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

interface Batch {
  id: string;
  source_filename: string;
  status: string;
  extraction_model: string | null;
  error_message: string | null;
  published_at: string | null;
  created_at: string;
}

const STATUS_LABELS: Record<string, string> = {
  uploaded: "Subido",
  processing: "Procesando…",
  review: "En revisión",
  published: "Publicado",
  rejected: "Rechazado",
};

const STATUS_COLORS: Record<string, string> = {
  uploaded: "bg-gray-100 text-gray-700",
  processing: "bg-blue-100 text-blue-700",
  review: "bg-amber-100 text-amber-800",
  published: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-700",
};

export function KnowledgeImportPanel() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [compiling, setCompiling] = useState(false);
  const [questionnaireStatus, setQuestionnaireStatus] = useState<{
    ready: boolean;
    question_count: number;
    questionnaire: { version: number; compiled_at: string | null } | null;
  } | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadQuestionnaireStatus = useCallback(async () => {
    const res = await fetch("/api/admin/knowledge/compile-questionnaire");
    const json = await res.json();
    if (res.ok) setQuestionnaireStatus(json.data);
  }, []);

  const loadBatches = useCallback(async () => {
    const res = await fetch("/api/admin/knowledge/import");
    const json = await res.json();
    if (res.ok) setBatches(json.data ?? []);
    setLoading(false);
    void loadQuestionnaireStatus();
  }, [loadQuestionnaireStatus]);

  useEffect(() => {
    loadBatches();
  }, [loadBatches]);

  useEffect(() => {
    const hasProcessing = batches.some((b) => b.status === "processing");
    if (!hasProcessing) return;

    const timer = setInterval(() => {
      loadBatches();
    }, 5000);

    return () => clearInterval(timer);
  }, [batches, loadBatches]);

  async function uploadFile(file: File) {
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Solo se permiten archivos PDF");
      return;
    }

    setUploading(true);
    setError("");

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/admin/knowledge/import", {
      method: "POST",
      body: formData,
    });
    const json = await res.json();

    if (!res.ok) {
      setError(json.error ?? "Error al subir");
      setUploading(false);
      return;
    }

    await loadBatches();
    setUploading(false);
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    await uploadFile(file);
    e.target.value = "";
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
  }

  async function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    if (file) await uploadFile(file);
  }

  async function handleProcess(batchId: string) {
    setProcessingId(batchId);
    setError("");

    try {
      const res = await fetch(`/api/admin/knowledge/batches/${batchId}/process`, {
        method: "POST",
      });
      const json = await res.json();

      if (!res.ok) {
        setError(json.error ?? "Error al procesar");
      }
    } catch {
      setError("Error de conexión al analizar. Revisa que el servidor esté corriendo.");
    }

    await loadBatches();
    setProcessingId(null);
  }

  async function handleCompileQuestionnaire() {
    setCompiling(true);
    setError("");
    setMessage("");
    const published = batches.find((b) => b.status === "published");
    const res = await fetch("/api/admin/knowledge/compile-questionnaire", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ batch_id: published?.id }),
    });
    const json = await res.json();
    setCompiling(false);
    if (!res.ok) {
      setError(json.error ?? "Error al compilar cuestionario");
      return;
    }
    setMessage(
      json.data.skipped
        ? `Cuestionario ya sincronizado (v${json.data.version})`
        : `Cuestionario v${json.data.version} compilado: ${json.data.symptomCount} preguntas`
    );
    await loadQuestionnaireStatus();
  }

  return (
    <div className="space-y-8">
      <section className="bg-white border border-[var(--border)] rounded-xl p-6">
        <h2 className="font-medium mb-4">Subir manual PDF</h2>
        <label
          className="flex flex-col items-center justify-center border-2 border-dashed border-[var(--border)] rounded-xl p-10 cursor-pointer hover:bg-gray-50 transition-colors"
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          <input
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={handleUpload}
            disabled={uploading}
          />
          <span className="text-[var(--muted)] text-sm text-center">
            {uploading
              ? "Subiendo PDF…"
              : "Arrastra o haz clic para seleccionar el manual biomagnético (PDF)"}
          </span>
        </label>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        {message && <p className="mt-3 text-sm text-green-700">{message}</p>}
      </section>

      <section className="bg-white border border-[var(--border)] rounded-xl p-6">
        <h2 className="font-medium mb-2">Cuestionario dinámico</h2>
        <p className="text-sm text-[var(--muted)] mb-4">
          Tras publicar la KB, compila el cuestionario para que los usuarios puedan
          evaluarse en <code className="text-xs">/app/evaluation/biomagnetic</code>.
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => void handleCompileQuestionnaire()}
            disabled={compiling || !batches.some((b) => b.status === "published")}
            className="rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--primary-hover)] disabled:opacity-50"
          >
            {compiling ? "Compilando…" : "Compilar cuestionario"}
          </button>
          {questionnaireStatus && (
            <span className="text-sm text-[var(--muted)]">
              {questionnaireStatus.ready
                ? `Activo: v${questionnaireStatus.questionnaire?.version} · ${questionnaireStatus.question_count} preguntas`
                : "Sin cuestionario activo"}
            </span>
          )}
        </div>
      </section>

      <section className="bg-white border border-[var(--border)] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--border)]">
          <h2 className="font-medium">Importaciones</h2>
        </div>

        {loading ? (
          <p className="p-6 text-sm text-[var(--muted)]">Cargando…</p>
        ) : batches.length === 0 ? (
          <p className="p-6 text-sm text-[var(--muted)]">
            No hay importaciones todavía.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-[var(--muted)]">
              <tr>
                <th className="px-6 py-3 font-medium">Archivo</th>
                <th className="px-6 py-3 font-medium">Estado</th>
                <th className="px-6 py-3 font-medium">Fecha</th>
                <th className="px-6 py-3 font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {batches.map((batch) => (
                <tr key={batch.id} className="border-t border-[var(--border)]">
                  <td className="px-6 py-4">{batch.source_filename}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[batch.status] ?? "bg-gray-100"}`}
                    >
                      {STATUS_LABELS[batch.status] ?? batch.status}
                    </span>
                    {batch.error_message && (
                      <p className="text-xs text-red-600 mt-1 max-w-xs">
                        {batch.error_message}
                      </p>
                    )}
                  </td>
                  <td className="px-6 py-4 text-[var(--muted)]">
                    {new Date(batch.created_at).toLocaleString("es")}
                  </td>
                  <td className="px-6 py-4 space-x-2">
                    {(batch.status === "uploaded" ||
                      batch.status === "review" ||
                      batch.status === "processing") && (
                      <button
                        onClick={() => handleProcess(batch.id)}
                        disabled={
                          processingId === batch.id || batch.status === "processing"
                        }
                        className="text-[var(--primary)] hover:underline disabled:opacity-50"
                      >
                        {processingId === batch.id || batch.status === "processing"
                          ? "Analizando…"
                          : batch.status === "review"
                            ? "Re-procesar"
                            : "Analizar manual"}
                      </button>
                    )}
                    {(batch.status === "review" ||
                      batch.status === "published" ||
                      batch.status === "processing") && (
                      <Link
                        href={`/admin/knowledge/${batch.id}`}
                        className="text-[var(--primary)] hover:underline"
                      >
                        Revisar
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
