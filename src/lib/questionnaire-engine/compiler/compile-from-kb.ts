import type { SupabaseClient } from "@supabase/supabase-js";

import { normalizeQuestionKey } from "../plain-language/dedupe-questions";
import {
  emotionalCoreAsIncluded,
  ensureEmotionalCoreInKb,
  mergeIncludedWithEmotionalCore,
} from "../plain-language/ensure-emotional-core";
import {
  ensureUrinaryCoreInKb,
  urinaryCoreAsIncluded,
} from "../plain-language/ensure-urinary-core";
import { resolveUserFacingSymptoms } from "../plain-language/resolve-question";
import type {
  CategoryMappingRow,
  CompileQuestionnaireResult,
  KbSectionRow,
  KbSymptomRow,
  QuestionTemplateRow,
  SymptomOverrideRow,
} from "../schema/question-config";
import { QuestionConfigSchema } from "../schema/question-config";
import { computeKbFingerprint } from "./fingerprint";
import { resolveSectionForSymptom } from "./section-resolver";

type AdminClient = SupabaseClient;

async function loadConfig(supabase: AdminClient) {
  const [sectionsRes, mappingsRes, templatesRes, overridesRes] = await Promise.all([
    supabase
      .from("kb_questionnaire_sections")
      .select("id, slug, label, sort_order")
      .eq("is_active", true)
      .order("sort_order"),
    supabase
      .from("kb_symptom_category_mappings")
      .select("pattern, section_id, priority")
      .eq("is_active", true),
    supabase
      .from("kb_question_templates")
      .select(
        "id, section_id, input_type, primary_question_template, secondary_question_template, config, clinical_weight, is_required, is_visible"
      )
      .eq("is_active", true),
    supabase.from("kb_symptom_question_overrides").select("*"),
  ]);

  if (sectionsRes.error) throw new Error(sectionsRes.error.message);
  if (mappingsRes.error) throw new Error(mappingsRes.error.message);
  if (templatesRes.error) throw new Error(templatesRes.error.message);
  if (overridesRes.error) throw new Error(overridesRes.error.message);

  const sections = (sectionsRes.data ?? []) as KbSectionRow[];
  const generalSection =
    sections.find((s) => s.slug === "general") ?? sections[sections.length - 1];

  if (!generalSection) {
    throw new Error("No hay secciones de cuestionario. Aplica la migración 00024.");
  }

  return {
    sections,
    sectionsById: new Map(sections.map((s) => [s.id, s])),
    mappings: (mappingsRes.data ?? []) as CategoryMappingRow[],
    templates: (templatesRes.data ?? []).map((t) => ({
      ...t,
      config: QuestionConfigSchema.parse(t.config ?? {}),
    })) as QuestionTemplateRow[],
    overrides: new Map(
      ((overridesRes.data ?? []) as SymptomOverrideRow[]).map((o) => [o.symptom_id, o])
    ),
    generalSectionId: generalSection.id,
  };
}

function pickTemplate(
  templates: QuestionTemplateRow[],
  sectionId: string
): QuestionTemplateRow {
  const sectionTemplate = templates.find((t) => t.section_id === sectionId);
  if (sectionTemplate) return sectionTemplate;

  const global = templates.find((t) => t.section_id === null);
  if (global) return global;

  throw new Error("No hay plantilla de pregunta global en kb_question_templates");
}

async function nextQuestionnaireVersion(supabase: AdminClient): Promise<number> {
  const { data } = await supabase
    .from("biomagnetic_questionnaires")
    .select("version")
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();

  return (data?.version ?? 0) + 1;
}

/**
 * Compiles active KB symptoms into a versioned patient questionnaire.
 * Only everyday-language questions are materialized; technical terms stay in KB.
 */
export async function compileQuestionnaireFromKB(
  supabase: AdminClient,
  batchId: string
): Promise<CompileQuestionnaireResult> {
  const { data: symptoms, error: symErr } = await supabase
    .from("kb_symptoms")
    .select(
      "id, slug, label_user, label_internal, category, version, updated_at, batch_id"
    )
    .eq("is_active", true)
    .order("label_user");

  if (symErr) throw new Error(`Error leyendo síntomas: ${symErr.message}`);

  const activeSymptoms = (symptoms ?? []) as KbSymptomRow[];

  if (activeSymptoms.length === 0) {
    return {
      skipped: true,
      reason: "No hay síntomas activos en la KB",
    };
  }

  const fingerprint = computeKbFingerprint(batchId, activeSymptoms);

  const { data: existing } = await supabase
    .from("biomagnetic_questionnaires")
    .select("id, version, kb_fingerprint")
    .eq("is_active", true)
    .maybeSingle();

  if (existing?.kb_fingerprint === fingerprint) {
    return {
      skipped: true,
      questionnaireId: existing.id,
      version: existing.version,
      fingerprint,
      symptomCount: activeSymptoms.length,
      reason: "El cuestionario ya está sincronizado con la KB actual",
    };
  }

  const config = await loadConfig(supabase);
  const { included: kbIncluded, excluded } = resolveUserFacingSymptoms(
    activeSymptoms,
    config.overrides
  );

  const coreByLabel = await ensureEmotionalCoreInKb(supabase, batchId);
  const urinaryByLabel = await ensureUrinaryCoreInKb(supabase, batchId);
  const coreIncluded = emotionalCoreAsIncluded(coreByLabel);
  const urinaryIncluded = urinaryCoreAsIncluded(urinaryByLabel);
  const included = mergeIncludedWithEmotionalCore(
    mergeIncludedWithEmotionalCore(kbIncluded, urinaryIncluded),
    coreIncluded
  );

  if (included.length === 0) {
    return {
      skipped: true,
      reason: `Ningún síntoma se pudo convertir a lenguaje cotidiano (${excluded.length} excluidos)`,
    };
  }

  const version = await nextQuestionnaireVersion(supabase);

  await supabase
    .from("biomagnetic_questionnaires")
    .update({ is_active: false, updated_at: new Date().toISOString() })
    .eq("is_active", true);

  const { data: questionnaire, error: qErr } = await supabase
    .from("biomagnetic_questionnaires")
    .insert({
      version,
      title: `Evaluación de bienestar v${version}`,
      is_active: true,
      kb_fingerprint: fingerprint,
      kb_batch_id: batchId,
      symptom_count: included.length,
      compiled_at: new Date().toISOString(),
    })
    .select("id, version")
    .single();

  if (qErr) throw new Error(`Error creando cuestionario: ${qErr.message}`);

  const globalByQuestion = new Map<string, typeof included>();
  for (const item of included) {
    const key = normalizeQuestionKey(item.question);
    const list = globalByQuestion.get(key) ?? [];
    list.push(item);
    globalByQuestion.set(key, list);
  }

  const bySection = new Map<string, typeof included>();

  for (const group of globalByQuestion.values()) {
    const primary = group[0];
    const section = resolveSectionForSymptom(
      primary.symptom.label_user,
      primary.symptom.category,
      config.mappings,
      config.sectionsById,
      config.generalSectionId
    );
    const list = bySection.get(section.id) ?? [];
    list.push(...group);
    bySection.set(section.id, list);
  }

  const questionsToInsert: Record<string, unknown>[] = [];
  let orderIndex = 0;

  const sortedSections = [...config.sections].filter((s) => bySection.has(s.id));

  for (const section of sortedSections) {
    const sectionItems = bySection.get(section.id) ?? [];
    sectionItems.sort((a, b) => a.question.localeCompare(b.question, "es"));

    const groupedByQuestion = new Map<string, (typeof sectionItems)[number][]>();
    for (const item of sectionItems) {
      const key = normalizeQuestionKey(item.question);
      const list = groupedByQuestion.get(key) ?? [];
      list.push(item);
      groupedByQuestion.set(key, list);
    }

    for (const group of groupedByQuestion.values()) {
      const item = group[0];
      const { symptom, question } = item;
      const override = config.overrides.get(symptom.id);
      const template = pickTemplate(config.templates, section.id);

      const inputType = override?.input_type ?? template.input_type;
      const secondaryText =
        override?.secondary_question_text ??
        template.secondary_question_template ??
        null;

      const mergedSymptomIds = group.map((g) => g.symptom.id);
      const mergedInternalLabels = group.map(
        (g) => g.symptom.label_internal ?? g.symptom.label_user
      );

      const configJson = {
        ...(override?.config ?? template.config),
        internal_label: symptom.label_internal ?? symptom.label_user,
        symptom_category: symptom.category,
        plain_language_source: item.source,
        ...(mergedSymptomIds.length > 1
          ? {
              merged_symptom_ids: mergedSymptomIds,
              merged_internal_labels: mergedInternalLabels,
            }
          : {}),
      };
      const clinicalWeight = override?.clinical_weight ?? template.clinical_weight;
      const isVisible = override?.is_visible ?? template.is_visible;
      const isRequired = override?.is_required ?? template.is_required;

      orderIndex += 1;

      questionsToInsert.push({
        questionnaire_id: questionnaire.id,
        symptom_id: symptom.id,
        section_id: section.id,
        question_text: question,
        secondary_question_text: secondaryText,
        description: section.label,
        input_type: inputType,
        order_index: override?.sort_order ?? orderIndex,
        is_required: isRequired,
        is_visible: isVisible,
        clinical_weight: clinicalWeight,
        config: configJson,
      });
    }
  }

  const BATCH = 100;
  for (let i = 0; i < questionsToInsert.length; i += BATCH) {
    const chunk = questionsToInsert.slice(i, i + BATCH);
    const { error: insErr } = await supabase
      .from("biomagnetic_questions")
      .insert(chunk);

    if (insErr) {
      throw new Error(`Error insertando preguntas: ${insErr.message}`);
    }
  }

  console.info(
    `[questionnaire] v${version}: ${questionsToInsert.length} preguntas únicas (${included.length} síntomas mapeados), ${excluded.length} términos técnicos excluidos`
  );

  return {
    skipped: false,
    questionnaireId: questionnaire.id,
    version: questionnaire.version,
    symptomCount: questionsToInsert.length,
    fingerprint,
  };
}
