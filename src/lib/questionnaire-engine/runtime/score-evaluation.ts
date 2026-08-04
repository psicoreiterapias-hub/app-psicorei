import { getMergedSymptomIds } from "../plain-language/dedupe-questions";
import type { RuntimeQuestion, RuntimeSection } from "./build-questionnaire";
import type { QuestionResponseValue } from "./evaluate-when";

export interface DetectedSymptom {
  symptom_id: string;
  question_id: string;
  /** Everyday wording shown to the patient */
  label: string;
  /** Technical KB term for Inference Engine / therapist only */
  internal_label: string | null;
  section_slug: string;
  section_label: string;
  primary_response: unknown;
  followups: Record<string, unknown>;
  clinical_weight: number;
  score: number;
}

export interface SectionScore {
  section_slug: string;
  section_label: string;
  score: number;
  symptom_count: number;
}

export interface EvaluationOutput {
  detected_symptoms: DetectedSymptom[];
  affected_sections: SectionScore[];
  overall_score: number;
  raw_response_count: number;
}

function scorePrimary(value: QuestionResponseValue): number {
  const v = value.primary?.value;
  if (v === true) return 1;
  if (v === false || v == null) return 0;
  if (typeof v === "number") return Math.min(1, Math.max(0, v / 10));
  return 0.5;
}

function scoreFollowups(value: QuestionResponseValue): number {
  const freq = value.followups?.frequency;
  if (typeof freq === "string") {
    const map: Record<string, number> = {
      nunca: 0,
      ocasionalmente: 0.35,
      frecuentemente: 0.7,
      siempre: 1,
    };
    return map[freq.toLowerCase()] ?? 0.5;
  }
  const intensity = value.followups?.intensity;
  if (typeof intensity === "number") return intensity / 10;
  return 0;
}

export function buildEvaluationOutput(
  sections: RuntimeSection[],
  responses: Map<string, QuestionResponseValue>,
  /** Technical labels from KB — never shown as patient-facing label */
  internalLabels = new Map<string, string>()
): EvaluationOutput {
  const detected: DetectedSymptom[] = [];
  const sectionScores = new Map<string, SectionScore>();

  for (const section of sections) {
    for (const q of section.questions) {
      const value = responses.get(q.id);
      if (!value) continue;

      const primaryScore = scorePrimary(value);
      const followupScore = scoreFollowups(value);
      const combined =
        primaryScore > 0 ? primaryScore * 0.6 + followupScore * 0.4 : primaryScore;

      const weighted = combined * q.clinical_weight;

      if (primaryScore > 0 || followupScore > 0) {
        const cfg = q.config as {
          internal_label?: string;
          merged_internal_labels?: string[];
        };
        const symptomIds = getMergedSymptomIds(q);
        const internalLabelsForGroup = cfg.merged_internal_labels?.length
          ? cfg.merged_internal_labels
          : ([cfg.internal_label ?? internalLabels.get(q.symptom_id) ?? null].filter(
              Boolean
            ) as string[]);

        for (let i = 0; i < symptomIds.length; i++) {
          const sid = symptomIds[i];
          detected.push({
            symptom_id: sid,
            question_id: q.id,
            label: q.question_text,
            internal_label:
              internalLabelsForGroup[i] ??
              internalLabels.get(sid) ??
              cfg.internal_label ??
              null,
            section_slug: section.slug,
            section_label: section.label,
            primary_response: value.primary?.value ?? null,
            followups: { ...(value.followups ?? {}) },
            clinical_weight: q.clinical_weight,
            score: weighted,
          });
        }
      }

      const existing = sectionScores.get(section.slug) ?? {
        section_slug: section.slug,
        section_label: section.label,
        score: 0,
        symptom_count: 0,
      };
      existing.score += weighted;
      if (weighted > 0) existing.symptom_count += 1;
      sectionScores.set(section.slug, existing);
    }
  }

  const affected_sections = [...sectionScores.values()]
    .filter((s) => s.symptom_count > 0)
    .sort((a, b) => b.score - a.score);

  const overall =
    detected.length > 0
      ? detected.reduce((sum, d) => sum + d.score, 0) / detected.length
      : 0;

  return {
    detected_symptoms: detected.sort((a, b) => b.score - a.score),
    affected_sections,
    overall_score: Math.round(overall * 100) / 100,
    raw_response_count: responses.size,
  };
}
