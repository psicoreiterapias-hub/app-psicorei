import type { SupabaseClient } from "@supabase/supabase-js";

/** If draft rows exist but batch stayed in processing, mark as review. */
export async function recoverStuckProcessingBatch(
  client: SupabaseClient,
  batchId: string
): Promise<boolean> {
  const { data: batch, error: batchError } = await client
    .from("kb_import_batches")
    .select("id, status, updated_at")
    .eq("id", batchId)
    .maybeSingle();

  if (batchError || !batch || batch.status !== "processing") return false;

  const updatedAt = batch.updated_at ? new Date(batch.updated_at).getTime() : 0;
  const ageMs = Date.now() - updatedAt;
  if (ageMs < 60_000) return false;

  const { count, error: countError } = await client
    .from("kb_wellness_patterns")
    .select("id", { count: "exact", head: true })
    .eq("batch_id", batchId);

  if (countError || !count) return false;

  const { error: updateError } = await client
    .from("kb_import_batches")
    .update({
      status: "review",
      error_message: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", batchId);

  if (updateError) return false;
  return true;
}

export async function recoverAllStuckProcessingBatches(
  client: SupabaseClient
): Promise<number> {
  const { data: stuck, error } = await client
    .from("kb_import_batches")
    .select("id")
    .eq("status", "processing");

  if (error || !stuck?.length) return 0;

  let recovered = 0;
  for (const row of stuck) {
    const ok = await recoverStuckProcessingBatch(client, row.id);
    if (ok) recovered++;
  }
  return recovered;
}
