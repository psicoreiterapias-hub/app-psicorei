import type { KbSymptomRow } from "../schema/question-config";
import {
  PLAIN_LANGUAGE_VERSION,
  type PlainLanguageDecision,
  resolvePlainLanguage,
} from "./lexicon";

export { PLAIN_LANGUAGE_VERSION };

export interface UserFacingSymptom {
  symptom: KbSymptomRow;
  question: string;
  source: "lexicon" | "everyday" | "override";
}

export interface ResolveBatchResult {
  included: UserFacingSymptom[];
  excluded: { symptom: KbSymptomRow; reason: string }[];
}

/**
 * Filter KB symptoms for the patient questionnaire and resolve everyday wording.
 * Technical labels remain on the symptom row for Inference Engine / therapist.
 */
export function resolveUserFacingSymptoms(
  symptoms: KbSymptomRow[],
  overrides: Map<string, { question_text: string | null; is_visible: boolean | null }>
): ResolveBatchResult {
  const included: UserFacingSymptom[] = [];
  const excluded: { symptom: KbSymptomRow; reason: string }[] = [];

  for (const symptom of symptoms) {
    const override = overrides.get(symptom.id);

    if (override?.is_visible === false) {
      excluded.push({ symptom, reason: "oculto por override admin" });
      continue;
    }

    if (override?.question_text?.trim()) {
      included.push({
        symptom,
        question: override.question_text.trim(),
        source: "override",
      });
      continue;
    }

    const decision: PlainLanguageDecision = resolvePlainLanguage(
      symptom.label_user,
      symptom.label_internal
    );

    if (decision.action === "exclude") {
      excluded.push({ symptom, reason: decision.reason });
      continue;
    }

    included.push({
      symptom,
      question: decision.question,
      source: decision.source,
    });
  }

  return { included, excluded };
}
