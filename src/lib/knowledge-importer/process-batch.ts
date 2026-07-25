import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { extractTextFromPdf } from "./extract-pdf";
import { extractKnowledgeWithAi } from "./extract-ai";
import { persistExtractionDraft } from "./persist-draft";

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
  const kb = supabase.schema("knowledge");

  const { data: batch, error: batchError } = await kb
    .from("kb_import_batches")
    .select("*")
    .eq("id", batchId)
    .single();

  if (batchError || !batch) {
    throw new Error("Lote de importación no encontrado");
  }

  if (batch.status !== "uploaded" && batch.status !== "review") {
    throw new Error(`El lote no puede procesarse en estado: ${batch.status}`);
  }

  await kb
    .from("kb_import_batches")
    .update({ status: "processing", error_message: null })
    .eq("id", batchId);

  try {
    const { data: fileData, error: downloadError } = await supabase.storage
      .from("knowledge-imports")
      .download(batch.source_storage_path);

    if (downloadError || !fileData) {
      throw new Error(`No se pudo descargar el PDF: ${downloadError?.message}`);
    }

    const buffer = Buffer.from(await fileData.arrayBuffer());
    const { text, pageCount } = await extractTextFromPdf(buffer);

    if (!text.trim()) {
      throw new Error("El PDF no contiene texto extraíble");
    }

    const { extraction, model } = await extractKnowledgeWithAi(text);

    const stats = await persistExtractionDraft(supabase, batchId, extraction);

    await kb
      .from("kb_import_batches")
      .update({
        status: "review",
        extracted_raw: {
          ...extraction,
          meta: { page_count: pageCount, text_length: text.length },
        },
        extraction_model: model,
        error_message: null,
      })
      .eq("id", batchId);

    await supabase.schema("admin").from("audit_logs").insert({
      actor_id: actorId,
      action: "knowledge_import_processed",
      entity_type: "kb_import_batch",
      entity_id: batchId,
      payload: stats,
    });

    return { ...stats, model };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error desconocido";
    await kb
      .from("kb_import_batches")
      .update({ status: "uploaded", error_message: message })
      .eq("id", batchId);
    throw err;
  }
}

export async function publishImportBatch(
  supabase: SupabaseClient,
  batchId: string,
  reviewerId: string
): Promise<void> {
  const { error } = await supabase.schema("knowledge").rpc("publish_batch", {
    p_batch_id: batchId,
    p_reviewer_id: reviewerId,
  });

  if (error) {
    throw new Error(`Error al publicar: ${error.message}`);
  }

  await supabase.schema("admin").from("audit_logs").insert({
    actor_id: reviewerId,
    action: "knowledge_batch_published",
    entity_type: "kb_import_batch",
    entity_id: batchId,
    payload: {},
  });
}

export async function rejectImportBatch(
  supabase: SupabaseClient,
  batchId: string,
  reviewerId: string,
  notes?: string
): Promise<void> {
  const kb = supabase.schema("knowledge");

  const { error } = await kb
    .from("kb_import_batches")
    .update({
      status: "rejected",
      reviewed_by: reviewerId,
      notes: notes ?? null,
    })
    .eq("id", batchId);

  if (error) throw new Error(error.message);

  await supabase.schema("admin").from("audit_logs").insert({
    actor_id: reviewerId,
    action: "knowledge_batch_rejected",
    entity_type: "kb_import_batch",
    entity_id: batchId,
    payload: { notes },
  });
}
