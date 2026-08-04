import type { RuntimeQuestion } from "../runtime/build-questionnaire";

export function normalizeQuestionKey(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\s+/g, " ");
}

interface MergeConfig {
  merged_symptom_ids?: string[];
  merged_question_ids?: string[];
  merged_internal_labels?: string[];
}

export function getMergedSymptomIds(question: RuntimeQuestion): string[] {
  const cfg = question.config as MergeConfig;
  if (cfg.merged_symptom_ids?.length) return cfg.merged_symptom_ids;
  return [question.symptom_id];
}

export function getMergedQuestionIds(question: RuntimeQuestion): string[] {
  const cfg = question.config as MergeConfig;
  if (cfg.merged_question_ids?.length) return cfg.merged_question_ids;
  return [question.id];
}

/** One chip per identical patient-facing question within a section. */
export function dedupeRuntimeQuestions(
  questions: RuntimeQuestion[]
): RuntimeQuestion[] {
  const groups = new Map<string, RuntimeQuestion[]>();

  for (const q of questions) {
    const key = normalizeQuestionKey(q.question_text);
    const list = groups.get(key) ?? [];
    list.push(q);
    groups.set(key, list);
  }

  const deduped: RuntimeQuestion[] = [];

  for (const group of groups.values()) {
    group.sort((a, b) => a.order_index - b.order_index);
    const primary = group[0];
    const cfg = primary.config as MergeConfig;

    const mergedSymptomIds = [
      ...new Set([
        ...(cfg.merged_symptom_ids ?? []),
        ...group.map((q) => q.symptom_id),
      ]),
    ];
    const mergedQuestionIds = [
      ...new Set([...(cfg.merged_question_ids ?? []), ...group.map((q) => q.id)]),
    ];
    const mergedInternalLabels = [
      ...new Set([
        ...(cfg.merged_internal_labels ?? []),
        ...(group
          .map((q) => (q.config as { internal_label?: string }).internal_label)
          .filter(Boolean) as string[]),
      ]),
    ];

    deduped.push({
      ...primary,
      config: {
        ...primary.config,
        merged_symptom_ids: mergedSymptomIds.length > 1 ? mergedSymptomIds : undefined,
        merged_question_ids:
          mergedQuestionIds.length > 1 ? mergedQuestionIds : undefined,
        merged_internal_labels:
          mergedInternalLabels.length > 1 ? mergedInternalLabels : undefined,
      },
    });
  }

  return deduped.sort((a, b) => a.order_index - b.order_index);
}

/** Merge DB rows that share the same patient-facing text (across sections). */
export function mergeQuestionsByText(questions: RuntimeQuestion[]): RuntimeQuestion[] {
  const groups = new Map<string, RuntimeQuestion[]>();

  for (const q of questions) {
    const key = normalizeQuestionKey(q.question_text);
    const list = groups.get(key) ?? [];
    list.push(q);
    groups.set(key, list);
  }

  return [...groups.values()].flatMap((group) => dedupeRuntimeQuestions(group));
}
