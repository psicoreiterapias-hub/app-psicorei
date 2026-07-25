import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Archivo PDF requerido" }, { status: 400 });
  }

  if (file.type !== "application/pdf") {
    return NextResponse.json({ error: "Solo se permiten archivos PDF" }, { status: 400 });
  }

  const admin = createAdminClient();
  const batchId = crypto.randomUUID();
  const storagePath = `${auth.user.id}/${batchId}/${file.name}`;

  const buffer = Buffer.from(await file.arrayBuffer());
  const { error: uploadError } = await admin.storage
    .from("knowledge-imports")
    .upload(storagePath, buffer, {
      contentType: "application/pdf",
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json(
      { error: `Error subiendo PDF: ${uploadError.message}` },
      { status: 500 }
    );
  }

  const { data: batch, error: batchError } = await admin
    .schema("knowledge")
    .from("kb_import_batches")
    .insert({
      id: batchId,
      source_filename: file.name,
      source_storage_path: storagePath,
      status: "uploaded",
      imported_by: auth.user.id,
    })
    .select("id, source_filename, status, created_at")
    .single();

  if (batchError) {
    return NextResponse.json({ error: batchError.message }, { status: 500 });
  }

  await admin.schema("admin").from("audit_logs").insert({
    actor_id: auth.user.id,
    action: "knowledge_pdf_uploaded",
    entity_type: "kb_import_batch",
    entity_id: batchId,
    payload: { filename: file.name },
  });

  return NextResponse.json({ data: batch }, { status: 201 });
}

export async function GET() {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const admin = createAdminClient();
  const { data, error } = await admin
    .schema("knowledge")
    .from("kb_import_batches")
    .select(
      "id, source_filename, status, extraction_model, error_message, published_at, created_at, updated_at"
    )
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data });
}
