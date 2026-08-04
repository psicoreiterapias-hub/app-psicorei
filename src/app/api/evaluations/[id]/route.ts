import { NextResponse } from "next/server";

import { requireUser } from "@/lib/auth/require-user";
import { loadActiveQuestionnaire } from "@/lib/questionnaire-engine";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;

  const { id } = await context.params;

  const { data: evaluation, error } = await auth.supabase
    .from("biomagnetic_evaluations")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !evaluation) {
    return NextResponse.json({ error: "Evaluación no encontrada" }, { status: 404 });
  }

  if (evaluation.user_id !== auth.user.id) {
    return NextResponse.json({ error: "Acceso denegado" }, { status: 403 });
  }

  const { data: responses } = await auth.supabase
    .from("biomagnetic_responses")
    .select("question_id, symptom_id, value, updated_at")
    .eq("evaluation_id", id);

  let questionnaire = null;
  if (evaluation.status === "in_progress") {
    questionnaire = await loadActiveQuestionnaire(auth.supabase);
  }

  let result = null;
  if (evaluation.status === "completed") {
    const { data: resultRow } = await auth.supabase
      .from("biomagnetic_results")
      .select(
        "overall_score, wellness_areas, suggest_professional, disclaimer, created_at"
      )
      .eq("evaluation_id", id)
      .maybeSingle();
    result = resultRow;
  }

  return NextResponse.json({
    data: {
      evaluation,
      responses: responses ?? [],
      questionnaire,
      result,
    },
  });
}
