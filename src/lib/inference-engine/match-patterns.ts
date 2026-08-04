import {
  INFERENCE_ENGINE_VERSION,
  MAX_MATCHED_PATTERNS,
  MAX_USER_RECOMMENDATIONS,
  MIN_PATTERN_SCORE,
} from "./constants";
import type {
  InferenceInput,
  InferenceOutput,
  KbBiomagneticPair,
  MatchedPattern,
  MatchedSymptomContribution,
  WellnessRecommendation,
} from "./types";

function buildSymptomScoreMap(
  detected: InferenceInput["detected_symptoms"]
): Map<string, number> {
  const map = new Map<string, number>();
  for (const item of detected) {
    const prev = map.get(item.symptom_id) ?? 0;
    map.set(item.symptom_id, Math.max(prev, item.score));
  }
  return map;
}

function scorePattern(
  patternId: string,
  links: InferenceInput["kb"]["links"],
  symptomScores: Map<string, number>,
  priorityWeight: number
): { score: number; coverage: number; matched: MatchedSymptomContribution[] } | null {
  const patternLinks = links.filter((l) => l.pattern_id === patternId);
  if (!patternLinks.length) return null;

  const matched: MatchedSymptomContribution[] = [];

  for (const link of patternLinks) {
    const symptomScore = symptomScores.get(link.symptom_id);
    if (symptomScore == null || symptomScore <= 0) continue;
    matched.push({
      symptom_id: link.symptom_id,
      score: symptomScore,
      match_weight: Number(link.match_weight),
    });
  }

  if (!matched.length) return null;

  const weightedSum = matched.reduce((sum, m) => sum + m.score * m.match_weight, 0);
  const avgContribution = weightedSum / matched.length;
  const coverage = matched.length / patternLinks.length;
  const score = avgContribution * coverage * priorityWeight;

  return { score, coverage, matched };
}

export function matchPatterns(input: InferenceInput): InferenceOutput {
  const symptomScores = buildSymptomScoreMap(input.detected_symptoms);
  const matchedPatterns: MatchedPattern[] = [];

  for (const pattern of input.kb.patterns) {
    const result = scorePattern(
      pattern.id,
      input.kb.links,
      symptomScores,
      Number(pattern.priority_weight)
    );
    if (!result || result.score < MIN_PATTERN_SCORE) continue;

    matchedPatterns.push({
      pattern_id: pattern.id,
      slug: pattern.slug,
      wellness_area: pattern.wellness_area,
      user_description: pattern.user_description,
      internal_reference: pattern.internal_reference,
      therapist_notes: pattern.therapist_notes,
      score: Math.round(result.score * 1000) / 1000,
      coverage: Math.round(result.coverage * 1000) / 1000,
      matched_symptoms: result.matched,
    });
  }

  matchedPatterns.sort((a, b) => b.score - a.score);
  const topPatterns = matchedPatterns.slice(0, MAX_MATCHED_PATTERNS);
  const topPatternIds = new Set(topPatterns.map((p) => p.pattern_id));

  const pairs: KbBiomagneticPair[] = input.kb.pairs.filter((pair) =>
    topPatternIds.has(pair.pattern_id)
  );

  const recById = new Map(input.kb.recommendations.map((r) => [r.id, r]));
  const recommendations: WellnessRecommendation[] = [];
  const seenRecIds = new Set<string>();

  for (const pattern of topPatterns) {
    const links = input.kb.patternRecommendationLinks.filter(
      (l) => l.pattern_id === pattern.pattern_id
    );
    for (const link of links) {
      if (seenRecIds.has(link.recommendation_id)) continue;
      const rec = recById.get(link.recommendation_id);
      if (!rec) continue;
      seenRecIds.add(rec.id);
      recommendations.push({
        id: rec.id,
        type: rec.type,
        title: rec.title,
        body: rec.body,
        priority: rec.priority,
        source_pattern_slug: pattern.slug,
      });
    }
  }

  recommendations.sort((a, b) => b.priority - a.priority);

  const runAt = new Date().toISOString();

  return {
    engine_version: INFERENCE_ENGINE_VERSION,
    matched_patterns: topPatterns,
    user_recommendations: recommendations.slice(0, MAX_USER_RECOMMENDATIONS),
    matched_pattern_ids: topPatterns.map((p) => p.pattern_id),
    therapist_view: {
      engine_version: INFERENCE_ENGINE_VERSION,
      run_at: runAt,
      detected_symptom_count: input.detected_symptoms.length,
      patterns: topPatterns,
      pairs,
    },
  };
}
