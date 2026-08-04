import type { SupabaseClient } from "@supabase/supabase-js";

import { createAdminClient } from "@/lib/supabase/admin";

import { extractKnowledge } from "./extract-knowledge";
import { extractTextFromPdf } from "./extract-pdf";
import { getImportBatch, insertAuditLog, updateImportBatch } from "./kb-import-db";
import { persistExtractionDraft } from "./persist-draft";
import { publishKnowledgeBatch } from "./publish-batch";

export async function processImportBatch(
  batchId: string,
  actorId: string
): Promise<{
  symptomCount: number;
  patternCount: number;
  pairCount: number;
  model: string;
}> {
  const supabase = createAdminClient();

  const batch = await getImportBatch(supabase, batchId);

  if (!batch) {
    throw new Error("Lote de importación no encontrado");
  }

  const status = batch.status as string;
  const updatedAt = batch.updated_at as string | undefined;
  const isStaleProcessing =
    status === "processing" &&
    updatedAt &&
    Date.now() - new Date(updatedAt).getTime() > 2 * 60 * 1000;

  if (status === "processing" && !isStaleProcessing) {
    throw new Error(
      "Este lote ya se está procesando. Espera un minuto y recarga la página."
    );
  }

  if (status !== "uploaded" && status !== "review" && !isStaleProcessing) {
    throw new Error(`El lote no puede procesarse en estado: ${status}`);
  }

  await updateImportBatch(supabase, batchId, {
    status: "processing",
    error_message: null,
  });

  try {
    const storagePath = batch.source_storage_path as string;
    const { data: fileData, error: downloadError } = await supabase.storage
      .from("knowledge-imports")
      .download(storagePath);

    if (downloadError || !fileData) {
      throw new Error(`No se pudo descargar el PDF: ${downloadError?.message}`);
    }

    const buffer = Buffer.from(await fileData.arrayBuffer());
    const { text, pageCount } = await extractTextFromPdf(buffer);

    if (!text.trim()) {
      throw new Error("El PDF no contiene texto extraíble");
    }

    const { extraction, model } = await extractKnowledge(text);

    const stats = await persistExtractionDraft(supabase, batchId, extraction);

    // Guardar resumen liviano — el JSON completo en tablas KB (evita timeout/payload huge)
    await updateImportBatch(supabase, batchId, {
      status: "review",
      extracted_raw: {
        meta: {
          page_count: pageCount,
          text_length: text.length,
          pattern_count: stats.patternCount,
          symptom_count: stats.symptomCount,
          pair_count: stats.pairCount,
        },
        extraction_notes: extraction.extraction_notes ?? null,
      },
      extraction_model: model,
      error_message: null,
    });

    await insertAuditLog(supabase, {
      actorId,
      action: "knowledge_import_processed",
      entityType: "kb_import_batch",
      entityId: batchId,
      payload: stats,
    });

    return { ...stats, model };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error desconocido";
    try {
      await updateImportBatch(supabase, batchId, {
        status: "uploaded",
        error_message: message,
      });
    } catch (resetErr) {
      console.error("[process-batch] no se pudo resetear estado:", resetErr);
    }
    throw err;
  }
}

export async function publishImportBatch(
  supabase: SupabaseClient,
  batchId: string,
  reviewerId: string
): Promise<void> {
  await publishKnowledgeBatch(supabase, batchId, reviewerId);

  await insertAuditLog(supabase, {
    actorId: reviewerId,
    action: "knowledge_batch_published",
    entityType: "kb_import_batch",
    entityId: batchId,
    payload: {},
  });
}

export async function rejectImportBatch(
  supabase: SupabaseClient,
  batchId: string,
  reviewerId: string,
  notes?: string
): Promise<void> {
  await updateImportBatch(supabase, batchId, {
    status: "rejected",
    reviewed_by: reviewerId,
    notes: notes ?? undefined,
  });

  await insertAuditLog(supabase, {
    actorId: reviewerId,
    action: "knowledge_batch_rejected",
    entityType: "kb_import_batch",
    entityId: batchId,
    payload: { notes },
  });
}
