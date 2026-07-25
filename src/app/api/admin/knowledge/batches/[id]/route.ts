import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  publishImportBatch,
  rejectImportBatch,
} from "@/lib/knowledge-importer/process-batch";
import { createClient } from "@/lib/supabase/server";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const admin = createAdminClient();
  const kb = admin.schema("knowledge");

  const { data: batch, error: batchError } = await kb
    .from("kb_import_batches")
    .select("*")
    .eq("id", id)
    .single();

  if (batchError || !batch) {
    return NextResponse.json({ error: "Lote no encontrado" }, { status: 404 });
  }

  const { data: symptoms } = await kb
    .from("kb_symptoms")
    .select("*")
    .eq("batch_id", id)
    .order("label_user");

  const { data: patterns } = await kb
    .from("kb_wellness_patterns")
    .select("*")
    .eq("batch_id", id)
    .order("wellness_area");

  const patternIds = patterns?.map((p) => p.id) ?? [];

  const { data: pairs } = patternIds.length
    ? await kb
        .from("kb_biomagnetic_pairs")
        .select("*")
        .in("pattern_id", patternIds)
        .order("created_at")
    : { data: [] };

  const { data: links } = patternIds.length
    ? await kb
        .from("kb_symptom_pattern_links")
        .select("symptom_id, pattern_id, match_weight")
        .in("pattern_id", patternIds)
    : { data: [] };

  const { data: recommendations } = await kb
    .from("kb_user_recommendations")
    .select("*")
    .eq("batch_id", id);

  return NextResponse.json({
    data: {
      batch,
      symptoms: symptoms ?? [],
      patterns: patterns ?? [],
      pairs: pairs ?? [],
      symptomLinks: links ?? [],
      recommendations: recommendations ?? [],
    },
  });
}

export async function POST(request: Request, context: RouteContext) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const body = await request.json();
  const action = body.action as "publish" | "reject";

  const supabase = await createClient();

  try {
    if (action === "publish") {
      await publishImportBatch(supabase, id, auth.user.id);
      return NextResponse.json({ data: { status: "published" } });
    }

    if (action === "reject") {
      await rejectImportBatch(supabase, id, auth.user.id, body.notes);
      return NextResponse.json({ data: { status: "rejected" } });
    }

    return NextResponse.json({ error: "Acción inválida" }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error en la acción";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
