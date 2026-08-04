import { NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth/require-admin";
import { processImportBatch } from "@/lib/knowledge-importer/process-batch";
import { recoverStuckProcessingBatch } from "@/lib/knowledge-importer/recover-batch";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const maxDuration = 300;

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(_request: Request, context: RouteContext) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const { id } = await context.params;

  try {
    const admin = createAdminClient();
    await recoverStuckProcessingBatch(admin, id);
    const result = await processImportBatch(id, auth.user.id);
    return NextResponse.json({ data: result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error procesando importación";
    console.error("[process-batch]", id, message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
