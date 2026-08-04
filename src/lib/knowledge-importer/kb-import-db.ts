import type { SupabaseClient } from "@supabase/supabase-js";

export interface ImportBatchSummary {
  id: string;
  source_filename: string;
  status: string;
  extraction_model?: string | null;
  error_message?: string | null;
  published_at?: string | null;
  created_at: string;
  updated_at?: string;
}

const BATCH_LIST_COLUMNS =
  "id, source_filename, status, extraction_model, error_message, published_at, created_at, updated_at";

export async function createImportBatch(
  client: SupabaseClient,
  params: {
    id: string;
    sourceFilename: string;
    sourceStoragePath: string;
    importedBy: string;
  }
): Promise<ImportBatchSummary> {
  const { data, error } = await client
    .from("kb_import_batches")
    .insert({
      id: params.id,
      source_filename: params.sourceFilename,
      source_storage_path: params.sourceStoragePath,
      status: "uploaded",
      imported_by: params.importedBy,
    })
    .select(BATCH_LIST_COLUMNS)
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function listImportBatches(
  client: SupabaseClient
): Promise<ImportBatchSummary[]> {
  const { data, error } = await client
    .from("kb_import_batches")
    .select(BATCH_LIST_COLUMNS)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getImportBatch(
  client: SupabaseClient,
  id: string
): Promise<Record<string, unknown> | null> {
  const { data, error } = await client
    .from("kb_import_batches")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data as Record<string, unknown> | null;
}

export async function updateImportBatch(
  client: SupabaseClient,
  id: string,
  fields: {
    status?: string;
    extracted_raw?: unknown;
    extraction_model?: string;
    error_message?: string | null;
    reviewed_by?: string;
    notes?: string;
  }
): Promise<void> {
  const payload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (fields.status !== undefined) payload.status = fields.status;
  if (fields.extracted_raw !== undefined) payload.extracted_raw = fields.extracted_raw;
  if (fields.extraction_model !== undefined) {
    payload.extraction_model = fields.extraction_model;
  }
  if (fields.error_message !== undefined) payload.error_message = fields.error_message;
  if (fields.reviewed_by !== undefined) payload.reviewed_by = fields.reviewed_by;
  if (fields.notes !== undefined) payload.notes = fields.notes;

  const { error } = await client.from("kb_import_batches").update(payload).eq("id", id);

  if (error) throw new Error(error.message);
}

export async function insertAuditLog(
  client: SupabaseClient,
  params: {
    actorId: string;
    action: string;
    entityType: string;
    entityId: string;
    payload?: Record<string, unknown>;
  }
): Promise<void> {
  const { error } = await client.from("audit_logs").insert({
    actor_id: params.actorId,
    action: params.action,
    entity_type: params.entityType,
    entity_id: params.entityId,
    payload: params.payload ?? {},
  });

  // audit_logs is optional — don't block import flow if missing
  if (error && !error.message.includes("Could not find the table")) {
    console.warn("audit_logs insert skipped:", error.message);
  }
}
