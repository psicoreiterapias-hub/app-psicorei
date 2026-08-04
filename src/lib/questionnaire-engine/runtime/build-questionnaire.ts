import type { SupabaseClient } from "@supabase/supabase-js";

import type { PatientSection } from "../patient-ux/organize-questionnaire";
import { organizeQuestionnaireForPatient } from "../patient-ux/organize-questionnaire";
import { dedupeRuntimeQuestions } from "../plain-language/dedupe-questions";
import {
  emotionalCoreAsIncluded,
  ensureEmotionalCoreInKb,
} from "../plain-language/ensure-emotional-core";
import {
  ensureUrinaryCoreInKb,
  urinaryCoreAsIncluded,
} from "../plain-language/ensure-urinary-core";
import { rebalanceRuntimeSections } from "../plain-language/rebalance-sections";
import type { CategoryMappingRow, KbSectionRow } from "../schema/question-config";
import { QuestionConfigSchema } from "../schema/question-config";

export interface RuntimeQuestion {
  id: string;
  symptom_id: string;
  question_text: string;
  secondary_question_text: string | null;
  description: string | null;
  input_type: string;
  order_index: number;
  is_required: boolean;
  is_visible: boolean;
  clinical_weight: number;
  config: ReturnType<typeof QuestionConfigSchema.parse>;
}

export interface RuntimeSection {
  id: string;
  slug: string;
  label: string;
  sort_order: number;
  questions: RuntimeQuestion[];
}

export interface ActiveQuestionnaire {
  id: string;
  version: number;
  title: string;
  kb_fingerprint: string | null;
  kb_batch_id: string | null;
  symptom_count: number;
  sections: PatientSection[];
}

export async function loadActiveQuestionnaire(
  supabase: SupabaseClient
): Promise<ActiveQuestionnaire | null> {
  const { data: questionnaire, error: qErr } = await supabase
    .from("biomagnetic_questionnaires")
    .select("id, version, title, kb_fingerprint, kb_batch_id, symptom_count")
    .eq("is_active", true)
    .maybeSingle();

  if (qErr) throw new Error(qErr.message);
  if (!questionnaire) return null;

  const { data: questions, error: quErr } = await supabase
    .from("biomagnetic_questions")
    .select(
      "id, symptom_id, section_id, question_text, secondary_question_text, description, input_type, order_index, is_required, is_visible, clinical_weight, config"
    )
    .eq("questionnaire_id", questionnaire.id)
    .eq("is_visible", true)
    .order("order_index");

  if (quErr) throw new Error(quErr.message);

  await ensureCoreQuestionsInQuestionnaire(
    supabase,
    questionnaire.id,
    questionnaire.kb_batch_id,
    questions ?? [],
    "emotional",
    ensureEmotionalCoreInKb,
    emotionalCoreAsIncluded,
    "Estado Emocional",
    "emotional_core"
  );

  await ensureCoreQuestionsInQuestionnaire(
    supabase,
    questionnaire.id,
    questionnaire.kb_batch_id,
    questions ?? [],
    "urinary",
    ensureUrinaryCoreInKb,
    urinaryCoreAsIncluded,
    "Sistema Urinario",
    "urinary_core"
  );

  const { data: refreshedQuestions, error: refreshErr } = await supabase
    .from("biomagnetic_questions")
    .select(
      "id, symptom_id, section_id, question_text, secondary_question_text, description, input_type, order_index, is_required, is_visible, clinical_weight, config"
    )
    .eq("questionnaire_id", questionnaire.id)
    .eq("is_visible", true)
    .order("order_index");

  if (refreshErr) throw new Error(refreshErr.message);
  const questionRows = refreshedQuestions ?? questions ?? [];

  const [{ data: sections, error: sErr }, { data: mappings, error: mErr }] =
    await Promise.all([
      supabase
        .from("kb_questionnaire_sections")
        .select("id, slug, label, sort_order")
        .eq("is_active", true)
        .order("sort_order"),
      supabase
        .from("kb_symptom_category_mappings")
        .select("pattern, section_id, priority")
        .eq("is_active", true),
    ]);

  if (sErr) throw new Error(sErr.message);
  if (mErr) throw new Error(mErr.message);

  const sectionsById = new Map((sections ?? []).map((s) => [s.id, s]));
  const generalSection =
    (sections ?? []).find((s) => s.slug === "general") ??
    (sections ?? [])[(sections ?? []).length - 1];

  const grouped = new Map<string, RuntimeQuestion[]>();

  for (const q of questionRows) {
    if (!q.section_id) continue;
    const parsed = {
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
    };
    const list = grouped.get(q.section_id) ?? [];
    list.push(parsed);
    grouped.set(q.section_id, list);
  }

  const runtimeSections: RuntimeSection[] = rebalanceRuntimeSections(
    [...grouped.entries()]
      .map(([sectionId, qs]) => {
        const sec = sectionsById.get(sectionId);
        if (!sec) return null;
        return {
          id: sec.id,
          slug: sec.slug,
          label: sec.label,
          sort_order: sec.sort_order,
          questions: qs.sort((a, b) => a.order_index - b.order_index),
        };
      })
      .filter((s): s is RuntimeSection => s !== null)
      .sort((a, b) => a.sort_order - b.sort_order),
    {
      mappings: mappings ?? [],
      sectionsById,
      generalSectionId: generalSection?.id ?? "",
    }
  ).filter((s) => s.questions.length > 0);

  return {
    ...questionnaire,
    sections: organizeQuestionnaireForPatient(runtimeSections),
  };
}

async function ensureCoreQuestionsInQuestionnaire(
  supabase: SupabaseClient,
  questionnaireId: string,
  batchId: string | null,
  existing: { symptom_id: string; question_text: string; order_index: number }[],
  sectionSlug: string,
  ensureInKb: (
    supabase: SupabaseClient,
    batchId: string | null
  ) => Promise<
    Map<
      string,
      {
        id: string;
        label_user: string;
        label_internal: string | null;
        category: string | null;
      }
    >
  >,
  asIncluded: (
    map: Map<
      string,
      {
        id: string;
        label_user: string;
        label_internal: string | null;
        category: string | null;
      }
    >
  ) => {
    symptom: {
      id: string;
      label_user: string;
      label_internal: string | null;
      category: string | null;
    };
    question: string;
  }[],
  sectionLabel: string,
  coreFlag: string
): Promise<void> {
  const coreByLabel = await ensureInKb(supabase, batchId);
  const coreItems = asIncluded(coreByLabel);
  if (coreItems.length === 0) return;

  const { data: section } = await supabase
    .from("kb_questionnaire_sections")
    .select("id")
    .eq("slug", sectionSlug)
    .eq("is_active", true)
    .maybeSingle();

  if (!section) return;

  const { data: template } = await supabase
    .from("kb_question_templates")
    .select("input_type, clinical_weight, is_required, is_visible, config")
    .is("section_id", null)
    .eq("is_active", true)
    .limit(1)
    .maybeSingle();

  const existingSymptomIds = new Set(existing.map((q) => q.symptom_id));
  const existingQuestionKeys = new Set(
    existing.map((q) => q.question_text.trim().toLowerCase())
  );

  let maxOrder = existing.reduce((max, q) => Math.max(max, q.order_index), 0);
  const toInsert: Record<string, unknown>[] = [];

  for (const item of coreItems) {
    if (existingSymptomIds.has(item.symptom.id)) continue;
    if (existingQuestionKeys.has(item.question.trim().toLowerCase())) continue;

    maxOrder += 1;
    toInsert.push({
      questionnaire_id: questionnaireId,
      symptom_id: item.symptom.id,
      section_id: section.id,
      question_text: item.question,
      description: sectionLabel,
      input_type: template?.input_type ?? "boolean",
      order_index: maxOrder,
      is_required: template?.is_required ?? true,
      is_visible: template?.is_visible ?? true,
      clinical_weight: template?.clinical_weight ?? 1,
      config: {
        ...(template?.config ?? { followups: [] }),
        internal_label: item.symptom.label_internal ?? item.symptom.label_user,
        symptom_category: item.symptom.category,
        plain_language_source: "lexicon",
        [coreFlag]: true,
      },
    });
  }

  if (toInsert.length === 0) return;

  const { error } = await supabase.from("biomagnetic_questions").insert(toInsert);
  if (error) {
    console.warn(
      `[questionnaire] No se pudieron insertar preguntas (${sectionSlug}):`,
      error.message
    );
  }
}
