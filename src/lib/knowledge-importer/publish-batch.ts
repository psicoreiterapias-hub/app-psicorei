import type { SupabaseClient } from "@supabase/supabase-js";

import { compileQuestionnaireFromKB } from "@/lib/questionnaire-engine";
import { createAdminClient } from "@/lib/supabase/admin";

import { getImportBatch, updateImportBatch } from "./kb-import-db";

const KB_TABLES = [
  "kb_symptoms",
  "kb_wellness_patterns",
  "kb_biomagnetic_pairs",
  "kb_user_recommendations",
] as const;

async function setActiveForBatch(
  supabase: SupabaseClient,
  table: (typeof KB_TABLES)[number],
  batchId: string,
  isActive: boolean
): Promise<void> {
  const { error } = await supabase
    .from(table)
    .update({
      is_active: isActive,
      updated_at: new Date().toISOString(),
    })
    .eq("batch_id", batchId);

  if (error) {
    throw new Error(`Error actualizando ${table}: ${error.message}`);
  }
}

async function deactivateOtherBatches(
  supabase: SupabaseClient,
  table: (typeof KB_TABLES)[number],
  batchId: string
): Promise<void> {
  const { error } = await supabase
    .from(table)
    .update({
      is_active: false,
      updated_at: new Date().toISOString(),
    })
    .eq("is_active", true)
    .or(`batch_id.neq.${batchId},batch_id.is.null`);

  if (error) {
    throw new Error(`Error desactivando ${table}: ${error.message}`);
  }
}

/** Publish a reviewed import batch — direct DB updates (no RPC). */
export async function publishKnowledgeBatch(
  supabase: SupabaseClient,
  batchId: string,
  reviewerId: string
): Promise<void> {
  const batch = await getImportBatch(supabase, batchId);

  if (!batch) {
    throw new Error("Lote no encontrado");
  }

  const status = batch.status as string;
  if (status !== "review" && status !== "uploaded") {
    throw new Error(
      `El lote debe estar en revisión para publicarse (actual: ${status})`
    );
  }

  for (const table of KB_TABLES) {
    await deactivateOtherBatches(supabase, table, batchId);
    await setActiveForBatch(supabase, table, batchId, true);
  }

  await updateImportBatch(supabase, batchId, {
    status: "published",
    reviewed_by: reviewerId,
  });

  const { error: publishedAtError } = await supabase
    .from("kb_import_batches")
    .update({
      published_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", batchId);

  if (publishedAtError) {
    throw new Error(`Error marcando fecha de publicación: ${publishedAtError.message}`);
  }

  const admin = createAdminClient();
  const compileResult = await compileQuestionnaireFromKB(admin, batchId);

  if (!compileResult.skipped) {
    console.info(
      `[publish-batch] Cuestionario v${compileResult.version} compilado: ${compileResult.symptomCount} preguntas`
    );
  } else {
    console.info(`[publish-batch] Cuestionario: ${compileResult.reason}`);
  }
}
