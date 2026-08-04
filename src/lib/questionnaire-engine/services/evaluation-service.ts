import type { SupabaseClient } from "@supabase/supabase-js";

import { createAdminClient } from "@/lib/supabase/admin";

import { dedupeRuntimeQuestions } from "../plain-language/dedupe-questions";
import { loadActiveQuestionnaire } from "../runtime/build-questionnaire";
import type { QuestionResponseValue } from "../runtime/evaluate-when";
import { buildEvaluationOutput } from "../runtime/score-evaluation";
import { QuestionConfigSchema } from "../schema/question-config";

export async function startEvaluation(supabase: SupabaseClient, userId: string) {
  const questionnaire = await loadActiveQuestionnaire(supabase);
  if (!questionnaire) {
    throw new Error(
      "No hay cuestionario activo. Publica la base de conocimiento primero."
    );
  }

  const { data: existing } = await supabase
    .from("biomagnetic_evaluations")
    .select("id, status")
    .eq("user_id", userId)
    .eq("status", "in_progress")
    .maybeSingle();

  if (existing) {
    return { evaluationId: existing.id, resumed: true };
  }

  const { data, error } = await supabase
    .from("biomagnetic_evaluations")
    .insert({
      user_id: userId,
      questionnaire_id: questionnaire.id,
      status: "in_progress",
      kb_version: questionnaire.version,
      metadata: {
        kb_fingerprint: questionnaire.kb_fingerprint,
        kb_batch_id: questionnaire.kb_batch_id,
        questionnaire_version: questionnaire.version,
      },
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);
  return { evaluationId: data.id, resumed: false };
}

export async function saveResponses(
  supabase: SupabaseClient,
  evaluationId: string,
  userId: string,
  responses: {
    question_id: string;
    symptom_id: string;
    value: QuestionResponseValue;
  }[]
) {
  const { data: evaluation, error: evalErr } = await supabase
    .from("biomagnetic_evaluations")
    .select("id, user_id, status")
    .eq("id", evaluationId)
    .single();

  if (evalErr || !evaluation) throw new Error("Evaluación no encontrada");
  if (evaluation.user_id !== userId) throw new Error("Acceso denegado");
  if (evaluation.status !== "in_progress") {
    throw new Error("La evaluación ya está completada");
  }

  for (const r of responses) {
    const { error } = await supabase.from("biomagnetic_responses").upsert(
      {
        evaluation_id: evaluationId,
        question_id: r.question_id,
        symptom_id: r.symptom_id,
        value: r.value,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "evaluation_id,question_id" }
    );
    if (error) throw new Error(error.message);
  }

  await supabase
    .from("biomagnetic_evaluations")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", evaluationId);
}

export async function completeEvaluation(
  supabase: SupabaseClient,
  evaluationId: string,
  userId: string
) {
  const { data: evaluation, error: evalErr } = await supabase
    .from("biomagnetic_evaluations")
    .select("id, user_id, status, questionnaire_id, metadata")
    .eq("id", evaluationId)
    .single();

  if (evalErr || !evaluation) throw new Error("Evaluación no encontrada");
  if (evaluation.user_id !== userId) throw new Error("Acceso denegado");
  if (evaluation.status !== "in_progress") {
    throw new Error("La evaluación ya está completada");
  }

  const { data: qRows } = await supabase
    .from("biomagnetic_questions")
    .select(
      "id, symptom_id, section_id, question_text, input_type, order_index, is_required, is_visible, clinical_weight, config, secondary_question_text, description"
    )
    .eq("questionnaire_id", evaluation.questionnaire_id)
    .eq("is_visible", true);

  const sectionIds = [
    ...new Set((qRows ?? []).map((q) => q.section_id).filter(Boolean)),
  ] as string[];

  const { data: sections } = await supabase
    .from("kb_questionnaire_sections")
    .select("id, slug, label, sort_order")
    .in(
      "id",
      sectionIds.length ? sectionIds : ["00000000-0000-0000-0000-000000000000"]
    );

  const sectionsById = new Map((sections ?? []).map((s) => [s.id, s]));
  const grouped = new Map<string, typeof qRows>();

  for (const q of qRows ?? []) {
    if (!q.section_id) continue;
    const list = grouped.get(q.section_id) ?? [];
    list.push(q);
    grouped.set(q.section_id, list);
  }

  const runtimeSections = [...grouped.entries()]
    .map(([sid, qs]) => {
      const sec = sectionsById.get(sid);
      if (!sec) return null;
      const parsed = (qs ?? []).map((q) => ({
        id: q.id,
        symptom_id: q.symptom_id,
        question_text: q.question_text,
        secondary_question_text: q.secondary_question_text,
        description: q.description,
        input_type: q.input_type,
        order_index: q.order_index,
        is_required: q.is_required,
        is_visible: q.is_visible,
        clinical_weight: Number(q.clinical_weight ?? 1),
        config: QuestionConfigSchema.parse(q.config ?? {}),
      }));
      return {
        id: sec.id,
        slug: sec.slug,
        label: sec.label,
        sort_order: sec.sort_order,
        questions: dedupeRuntimeQuestions(parsed),
      };
    })
    .filter(Boolean)
    .sort((a, b) => (a?.sort_order ?? 0) - (b?.sort_order ?? 0)) as {
    id: string;
    slug: string;
    label: string;
    sort_order: number;
    questions: ReturnType<typeof dedupeRuntimeQuestions>;
  }[];

  const { data: responseRows } = await supabase
    .from("biomagnetic_responses")
    .select("question_id, symptom_id, value")
    .eq("evaluation_id", evaluationId);

  const responseMap = new Map<string, QuestionResponseValue>();
  for (const r of responseRows ?? []) {
    responseMap.set(r.question_id, r.value as QuestionResponseValue);
  }

  const symptomIds = [...new Set((qRows ?? []).map((q) => q.symptom_id))];
  const { data: symptoms } = await supabase
    .from("kb_symptoms")
    .select("id, label_user, label_internal")
    .in(
      "id",
      symptomIds.length ? symptomIds : ["00000000-0000-0000-0000-000000000000"]
    );

  const internalLabels = new Map(
    (symptoms ?? []).map((s) => [s.id, s.label_internal ?? s.label_user])
  );

  const output = buildEvaluationOutput(runtimeSections, responseMap, internalLabels);

  const admin = createAdminClient();

  const { error: resultErr } = await admin.from("biomagnetic_results").insert({
    evaluation_id: evaluationId,
    overall_score: output.overall_score,
    wellness_areas: output.affected_sections,
    user_recommendations: [],
    suggest_professional: output.overall_score >= 0.65,
    engine_version: "qe-1.0.0",
  });

  if (resultErr) throw new Error(resultErr.message);

  const { error: updateErr } = await supabase
    .from("biomagnetic_evaluations")
    .update({
      status: "completed",
      completed_at: new Date().toISOString(),
      metadata: {
        ...(evaluation.metadata as object),
        output_summary: {
          detected_count: output.detected_symptoms.length,
          overall_score: output.overall_score,
        },
      },
    })
    .eq("id", evaluationId);

  if (updateErr) throw new Error(updateErr.message);

  return output;
}
