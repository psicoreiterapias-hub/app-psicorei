/**
 * Offline inference smoke test — no DB required.
 * Run: npx tsx scripts/test-inference.ts
 */
import { matchPatterns } from "../src/lib/inference-engine/match-patterns";
import type { KbInferenceContext } from "../src/lib/inference-engine/types";
import type { DetectedSymptom } from "../src/lib/questionnaire-engine/runtime/score-evaluation";

const kb: KbInferenceContext = {
  patterns: [
    {
      id: "11111111-1111-1111-1111-111111111101",
      slug: "digestive-balance",
      wellness_area: "digestion",
      user_description: "Patrón de equilibrio digestivo",
      internal_reference: "PAT-DIG-01",
      priority_weight: 1.2,
      therapist_notes: "Revisar alimentación reciente",
    },
  ],
  links: [
    {
      symptom_id: "22222222-2222-2222-2222-222222222201",
      pattern_id: "11111111-1111-1111-1111-111111111101",
      match_weight: 1,
    },
    {
      symptom_id: "22222222-2222-2222-2222-222222222202",
      pattern_id: "11111111-1111-1111-1111-111111111101",
      match_weight: 0.85,
    },
  ],
  pairs: [
    {
      id: "33333333-3333-3333-3333-333333333301",
      pattern_id: "11111111-1111-1111-1111-111111111101",
      pair_code: "DG-01",
      point_a: "Estómago",
      point_b: "Hígado",
      duration_minutes: 20,
      observations: null,
      therapist_recommendations: "Hidratación y descanso",
    },
  ],
  recommendations: [
    {
      id: "44444444-4444-4444-4444-444444444401",
      type: "lifestyle",
      title: "Hidratación",
      body: "Beber agua a lo largo del día",
      priority: 10,
    },
  ],
  patternRecommendationLinks: [
    {
      pattern_id: "11111111-1111-1111-1111-111111111101",
      recommendation_id: "44444444-4444-4444-4444-444444444401",
    },
  ],
};

const detected: DetectedSymptom[] = [
  {
    symptom_id: "22222222-2222-2222-2222-222222222201",
    question_id: "q1",
    label: "Molestias digestivas",
    internal_label: "dispepsia",
    section_slug: "digestion",
    section_label: "Digestión",
    primary_response: true,
    followups: { frequency: "frecuentemente" },
    clinical_weight: 1,
    score: 0.72,
  },
  {
    symptom_id: "22222222-2222-2222-2222-222222222202",
    question_id: "q2",
    label: "Hinchazón abdominal",
    internal_label: "distension",
    section_slug: "digestion",
    section_label: "Digestión",
    primary_response: true,
    followups: { intensity: 6 },
    clinical_weight: 1,
    score: 0.55,
  },
];

const output = matchPatterns({ detected_symptoms: detected, kb });

console.log("Inference Engine smoke test");
console.log("Engine:", output.engine_version);
console.log("Matched patterns:", output.matched_patterns.length);
console.log(
  "Top pattern:",
  output.matched_patterns[0]?.slug,
  output.matched_patterns[0]?.score
);
console.log(
  "Recommendations:",
  output.user_recommendations.map((r) => r.title)
);
console.log("Therapist pairs:", output.therapist_view.pairs.length);
console.log("OK");
