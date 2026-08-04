import { resolveSectionForSymptom } from "../compiler/section-resolver";
import type { RuntimeQuestion, RuntimeSection } from "../runtime/build-questionnaire";
import type { CategoryMappingRow, KbSectionRow } from "../schema/question-config";
import { dedupeRuntimeQuestions, mergeQuestionsByText } from "./dedupe-questions";
import { isEmotionalPatientQuestion } from "./emotional-core";
import {
  isCardiacPatientQuestion,
  isEndocrineSymptomLabel,
  isSleepPatientQuestion,
  isUrinaryPatientQuestion,
} from "./section-classifiers";

interface RebalanceConfig {
  mappings: CategoryMappingRow[];
  sectionsById: Map<string, KbSectionRow>;
  generalSectionId: string;
}

interface QuestionConfigMeta {
  internal_label?: string;
  symptom_category?: string;
}

function pickFallbackSection(
  question: RuntimeQuestion,
  internal: string,
  bySlug: Map<string, RuntimeSection>
): RuntimeSection {
  if (isSleepPatientQuestion(internal, question.question_text)) {
    return bySlug.get("energy") ?? bySlug.get("general")!;
  }
  if (isCardiacPatientQuestion(internal, question.question_text)) {
    return bySlug.get("general") ?? bySlug.get("energy")!;
  }
  if (isEndocrineSymptomLabel(internal)) {
    return bySlug.get("endocrine") ?? bySlug.get("general")!;
  }
  return bySlug.get("musculoskeletal") ?? bySlug.get("general")!;
}

function assignQuestion(
  question: RuntimeQuestion,
  bySlug: Map<string, RuntimeSection>,
  config: RebalanceConfig
): void {
  const cfg = question.config as QuestionConfigMeta;
  const internal = cfg.internal_label ?? "";

  let target = resolveSectionForSymptom(
    internal || question.question_text,
    cfg.symptom_category ?? null,
    config.mappings,
    config.sectionsById,
    config.generalSectionId
  );

  if (
    target.slug === "emotional" &&
    !isEmotionalPatientQuestion(internal, question.question_text)
  ) {
    target = pickFallbackSection(question, internal, bySlug);
  } else if (
    target.slug === "urinary" &&
    !isUrinaryPatientQuestion(internal, question.question_text)
  ) {
    target = pickFallbackSection(question, internal, bySlug);
  } else if (
    (target.slug === "sleep" || target.slug === "nervous") &&
    isSleepPatientQuestion(internal, question.question_text)
  ) {
    target = bySlug.get("energy") ?? target;
  }

  bySlug.get(target.slug)?.questions.push(question);
}

/** Fix misclassified chips + one chip per question text across the whole wizard. */
export function rebalanceRuntimeSections(
  sections: RuntimeSection[],
  config: RebalanceConfig
): RuntimeSection[] {
  const bySlug = new Map<string, RuntimeSection>();

  for (const section of config.sectionsById.values()) {
    bySlug.set(section.slug, {
      id: section.id,
      slug: section.slug,
      label: section.label,
      sort_order: section.sort_order,
      questions: [],
    });
  }

  const allQuestions: RuntimeQuestion[] = [];
  for (const section of sections) {
    allQuestions.push(...section.questions);
  }

  const uniqueQuestions = mergeQuestionsByText(allQuestions);

  for (const question of uniqueQuestions) {
    assignQuestion(question, bySlug, config);
  }

  return [...config.sectionsById.values()]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((meta) => bySlug.get(meta.slug))
    .filter((s): s is RuntimeSection => !!s)
    .map((section) => ({
      ...section,
      questions: dedupeRuntimeQuestions(
        section.questions.sort((a, b) => a.order_index - b.order_index)
      ),
    }))
    .filter((s) => s.questions.length > 0);
}
