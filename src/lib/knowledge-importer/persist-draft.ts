import type { SupabaseClient } from "@supabase/supabase-js";
import type { KnowledgeExtraction } from "./schemas";
import { normalizeLabel, uniqueSlug } from "./utils";

type AdminClient = SupabaseClient;

export async function clearBatchDraftData(
  supabase: AdminClient,
  batchId: string
): Promise<void> {
  const kb = supabase.schema("knowledge");

  const { data: patterns } = await kb
    .from("kb_wellness_patterns")
    .select("id")
    .eq("batch_id", batchId);

  const patternIds = patterns?.map((p) => p.id) ?? [];

  if (patternIds.length > 0) {
    await kb.from("kb_biomagnetic_pairs").delete().eq("batch_id", batchId);
    await kb
      .from("kb_pattern_recommendation_links")
      .delete()
      .in("pattern_id", patternIds);
    await kb
      .from("kb_symptom_pattern_links")
      .delete()
      .in("pattern_id", patternIds);
  }

  await kb.from("kb_user_recommendations").delete().eq("batch_id", batchId);
  await kb.from("kb_wellness_patterns").delete().eq("batch_id", batchId);
  await kb.from("kb_symptoms").delete().eq("batch_id", batchId);
}

export async function persistExtractionDraft(
  supabase: AdminClient,
  batchId: string,
  extraction: KnowledgeExtraction
): Promise<{
  symptomCount: number;
  patternCount: number;
  pairCount: number;
}> {
  const kb = supabase.schema("knowledge");
  await clearBatchDraftData(supabase, batchId);

  const symptomIdByLabel = new Map<string, string>();

  for (const symptom of extraction.symptoms) {
    const slug = uniqueSlug(symptom.label_user, batchId);
    const { data, error } = await kb
      .from("kb_symptoms")
      .insert({
        slug,
        label_user: symptom.label_user.trim(),
        label_internal: symptom.label_internal ?? symptom.label_user,
        category: symptom.category,
        aliases: symptom.aliases ?? [],
        is_active: false,
        batch_id: batchId,
      })
      .select("id, label_user")
      .single();

    if (error) throw new Error(`Error guardando síntoma: ${error.message}`);
    symptomIdByLabel.set(normalizeLabel(data.label_user), data.id);
  }

  let pairCount = 0;

  for (const pattern of extraction.patterns) {
    const slug = uniqueSlug(pattern.internal_reference, batchId);
    const { data: patternRow, error: patternError } = await kb
      .from("kb_wellness_patterns")
      .insert({
        slug,
        internal_reference: pattern.internal_reference,
        wellness_area: pattern.wellness_area,
        user_description: pattern.user_description,
        priority_weight: pattern.priority_weight ?? 1,
        therapist_notes: pattern.therapist_notes,
        is_active: false,
        batch_id: batchId,
      })
      .select("id")
      .single();

    if (patternError) {
      throw new Error(`Error guardando patrón: ${patternError.message}`);
    }

    for (const label of pattern.linked_symptoms ?? []) {
      const symptomId = symptomIdByLabel.get(normalizeLabel(label));
      if (!symptomId) continue;

      await kb.from("kb_symptom_pattern_links").insert({
        symptom_id: symptomId,
        pattern_id: patternRow.id,
        match_weight: 1,
      });
    }

    for (const pair of pattern.biomagnetic_pairs ?? []) {
      const { error: pairError } = await kb.from("kb_biomagnetic_pairs").insert({
        pattern_id: patternRow.id,
        pair_code: pair.pair_code,
        point_a: pair.point_a,
        point_b: pair.point_b,
        duration_minutes: pair.duration_minutes,
        observations: pair.observations,
        therapist_recommendations: pair.therapist_recommendations,
        is_active: false,
        batch_id: batchId,
      });
      if (pairError) {
        throw new Error(`Error guardando par biomagnético: ${pairError.message}`);
      }
      pairCount++;
    }

    for (const rec of pattern.user_recommendations ?? []) {
      const { data: recRow, error: recError } = await kb
        .from("kb_user_recommendations")
        .insert({
          type: rec.type,
          title: rec.title,
          body: rec.body,
          priority: rec.priority ?? 0,
          is_active: false,
          batch_id: batchId,
        })
        .select("id")
        .single();

      if (recError) {
        throw new Error(`Error guardando recomendación: ${recError.message}`);
      }

      await kb.from("kb_pattern_recommendation_links").insert({
        pattern_id: patternRow.id,
        recommendation_id: recRow.id,
      });
    }
  }

  return {
    symptomCount: extraction.symptoms.length,
    patternCount: extraction.patterns.length,
    pairCount,
  };
}
