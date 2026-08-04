// @vitest-environment node

import { describe, expect, it } from "vitest";

import type { DetectedSymptom } from "@/lib/questionnaire-engine/runtime/score-evaluation";

import { matchPatterns } from "./match-patterns";
import type { KbInferenceContext } from "./types";

function symptom(id: string, score: number): DetectedSymptom {
  return {
    symptom_id: id,
    question_id: `q-${id}`,
    label: `Symptom ${id}`,
    internal_label: null,
    section_slug: "general",
    section_label: "General",
    primary_response: true,
    followups: {},
    clinical_weight: 1,
    score,
  };
}

const baseKb: KbInferenceContext = {
  patterns: [
    {
      id: "p1",
      slug: "digestive-balance",
      wellness_area: "digestion",
      user_description: "Digestive wellness pattern",
      internal_reference: "PAT-DIG-01",
      priority_weight: 1.2,
      therapist_notes: null,
    },
    {
      id: "p2",
      slug: "energy-vitality",
      wellness_area: "energy",
      user_description: "Energy pattern",
      internal_reference: "PAT-EN-01",
      priority_weight: 1,
      therapist_notes: null,
    },
  ],
  links: [
    { symptom_id: "s1", pattern_id: "p1", match_weight: 1 },
    { symptom_id: "s2", pattern_id: "p1", match_weight: 0.8 },
    { symptom_id: "s3", pattern_id: "p2", match_weight: 1 },
  ],
  pairs: [
    {
      id: "pair1",
      pattern_id: "p1",
      pair_code: "DG-01",
      point_a: "Stomach",
      point_b: "Liver",
      duration_minutes: 20,
      observations: null,
      therapist_recommendations: "Monitor hydration",
    },
  ],
  recommendations: [
    {
      id: "r1",
      type: "lifestyle",
      title: "Hydrate",
      body: "Drink water regularly",
      priority: 10,
    },
  ],
  patternRecommendationLinks: [{ pattern_id: "p1", recommendation_id: "r1" }],
};

describe("matchPatterns", () => {
  it("returns empty patterns when no symptoms detected", () => {
    const result = matchPatterns({
      detected_symptoms: [],
      kb: baseKb,
    });
    expect(result.matched_patterns).toHaveLength(0);
    expect(result.user_recommendations).toHaveLength(0);
  });

  it("matches pattern when linked symptoms have scores", () => {
    const result = matchPatterns({
      detected_symptoms: [symptom("s1", 0.8), symptom("s2", 0.6)],
      kb: baseKb,
    });

    expect(result.matched_patterns.length).toBeGreaterThan(0);
    expect(result.matched_patterns[0]?.slug).toBe("digestive-balance");
    expect(result.user_recommendations[0]?.title).toBe("Hydrate");
    expect(result.therapist_view.pairs).toHaveLength(1);
    expect(result.matched_pattern_ids).toContain("p1");
  });

  it("ranks higher-scoring patterns first", () => {
    const result = matchPatterns({
      detected_symptoms: [symptom("s1", 0.9), symptom("s2", 0.9), symptom("s3", 0.3)],
      kb: baseKb,
    });

    expect(result.matched_patterns[0]?.pattern_id).toBe("p1");
  });

  it("skips patterns below minimum score threshold", () => {
    const result = matchPatterns({
      detected_symptoms: [symptom("s3", 0.01)],
      kb: baseKb,
    });

    expect(result.matched_patterns).toHaveLength(0);
  });
});
