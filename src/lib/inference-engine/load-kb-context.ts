import type { SupabaseClient } from "@supabase/supabase-js";

import type { KbInferenceContext } from "./types";

const EMPTY_CONTEXT: KbInferenceContext = {
  patterns: [],
  links: [],
  pairs: [],
  recommendations: [],
  patternRecommendationLinks: [],
};

/**
 * Load active KB entities needed for pattern matching.
 * When batchId is set, restricts patterns/pairs/recs to that import batch.
 */
export async function loadKbInferenceContext(
  supabase: SupabaseClient,
  symptomIds: string[],
  batchId?: string | null
): Promise<KbInferenceContext> {
  if (!symptomIds.length) return EMPTY_CONTEXT;

  let linksQuery = supabase
    .from("kb_symptom_pattern_links")
    .select("symptom_id, pattern_id, match_weight")
    .in("symptom_id", symptomIds);

  const { data: links, error: linksError } = await linksQuery;
  if (linksError || !links?.length) return EMPTY_CONTEXT;

  const patternIds = [...new Set(links.map((l) => l.pattern_id))];

  let patternsQuery = supabase
    .from("kb_wellness_patterns")
    .select(
      "id, slug, wellness_area, user_description, internal_reference, priority_weight, therapist_notes"
    )
    .in("id", patternIds)
    .eq("is_active", true);

  if (batchId) {
    patternsQuery = patternsQuery.eq("batch_id", batchId);
  }

  const { data: patterns, error: patternsError } = await patternsQuery;
  if (patternsError || !patterns?.length) return EMPTY_CONTEXT;

  const activePatternIds = patterns.map((p) => p.id);

  const { data: pairs } = await supabase
    .from("kb_biomagnetic_pairs")
    .select(
      "id, pattern_id, pair_code, point_a, point_b, duration_minutes, observations, therapist_recommendations"
    )
    .in("pattern_id", activePatternIds)
    .eq("is_active", true);

  const { data: patternRecLinks } = await supabase
    .from("kb_pattern_recommendation_links")
    .select("pattern_id, recommendation_id")
    .in("pattern_id", activePatternIds);

  const recommendationIds = [
    ...new Set((patternRecLinks ?? []).map((l) => l.recommendation_id)),
  ];

  const { data: recommendations } = recommendationIds.length
    ? await supabase
        .from("kb_user_recommendations")
        .select("id, type, title, body, priority")
        .in("id", recommendationIds)
        .eq("is_active", true)
    : { data: [] as never[] };

  return {
    patterns: patterns.map((p) => ({
      ...p,
      priority_weight: Number(p.priority_weight),
    })),
    links: links
      .filter((l) => activePatternIds.includes(l.pattern_id))
      .map((l) => ({
        ...l,
        match_weight: Number(l.match_weight),
      })),
    pairs: pairs ?? [],
    recommendations: recommendations ?? [],
    patternRecommendationLinks: patternRecLinks ?? [],
  };
}
