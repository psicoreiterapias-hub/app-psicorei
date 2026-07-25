import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { processImportBatch } from "@/lib/knowledge-importer/process-batch";

export const runtime = "nodejs";
export const maxDuration = 300;

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(_request: Request, context: RouteContext) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const { id } = await context.params;

  try {
    const result = await processImportBatch(id, auth.user.id);
    return NextResponse.json({ data: result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error procesando importación";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
