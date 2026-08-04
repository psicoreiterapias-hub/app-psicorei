import { type NextRequest, NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth/require-admin";
import {
  createImportBatch,
  insertAuditLog,
  listImportBatches,
} from "@/lib/knowledge-importer/kb-import-db";
import { recoverAllStuckProcessingBatches } from "@/lib/knowledge-importer/recover-batch";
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

  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
    return NextResponse.json(
      { error: "Solo se permiten archivos PDF" },
      { status: 400 }
    );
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

  try {
    const batch = await createImportBatch(admin, {
      id: batchId,
      sourceFilename: file.name,
      sourceStoragePath: storagePath,
      importedBy: auth.user.id,
    });

    await insertAuditLog(admin, {
      actorId: auth.user.id,
      action: "knowledge_pdf_uploaded",
      entityType: "kb_import_batch",
      entityId: batchId,
      payload: { filename: file.name },
    });

    return NextResponse.json({ data: batch }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error guardando importación";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET() {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const admin = createAdminClient();

  try {
    await recoverAllStuckProcessingBatches(admin);
    const data = await listImportBatches(admin);
    return NextResponse.json({ data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error listando importaciones";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
