import type { SupabaseClient } from "@supabase/supabase-js";

import type { EvaluationOutput } from "@/lib/questionnaire-engine/runtime/score-evaluation";

import { loadKbInferenceContext } from "./load-kb-context";
import { matchPatterns } from "./match-patterns";
import type { InferenceOutput } from "./types";

export interface RunInferenceOptions {
  supabase: SupabaseClient;
  questionnaireOutput: EvaluationOutput;
  kbBatchId?: string | null;
}

export async function runInference(
  options: RunInferenceOptions
): Promise<InferenceOutput | null> {
  const symptomIds = [
    ...new Set(options.questionnaireOutput.detected_symptoms.map((s) => s.symptom_id)),
  ];

  if (!symptomIds.length) return null;

  const kb = await loadKbInferenceContext(
    options.supabase,
    symptomIds,
    options.kbBatchId
  );

  if (!kb.patterns.length || !kb.links.length) return null;

  return matchPatterns({
    detected_symptoms: options.questionnaireOutput.detected_symptoms,
    kb,
  });
}

export { matchPatterns } from "./match-patterns";
export { loadKbInferenceContext } from "./load-kb-context";
export * from "./constants";
export * from "./types";
