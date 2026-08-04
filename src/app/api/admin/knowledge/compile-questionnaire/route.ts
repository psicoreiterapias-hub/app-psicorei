import { NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth/require-admin";
import { compileQuestionnaireFromKB } from "@/lib/questionnaire-engine";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  let batchId: string | undefined;
  try {
    const body = await request.json().catch(() => ({}));
    batchId = body.batch_id as string | undefined;
  } catch {
    /* empty body ok */
  }

  const admin = createAdminClient();

  if (!batchId) {
    const { data, error } = await admin
      .from("kb_import_batches")
      .select("id")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error || !data) {
      return NextResponse.json(
        { error: "No hay lote publicado. Publica la KB primero." },
        { status: 400 }
      );
    }
    batchId = data.id;
  }

  try {
    const result = await compileQuestionnaireFromKB(admin, batchId);
    return NextResponse.json({ data: result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error al compilar";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET() {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const admin = createAdminClient();

  const { data: questionnaire } = await admin
    .from("biomagnetic_questionnaires")
    .select("id, version, symptom_count, is_active, compiled_at, kb_fingerprint")
    .eq("is_active", true)
    .maybeSingle();

  const questionCount = questionnaire
    ? ((
        await admin
          .from("biomagnetic_questions")
          .select("*", { count: "exact", head: true })
          .eq("questionnaire_id", questionnaire.id)
      ).count ?? 0)
    : 0;

  return NextResponse.json({
    data: {
      questionnaire,
      question_count: questionCount,
      ready: Boolean(questionnaire && questionCount > 0),
    },
  });
}
