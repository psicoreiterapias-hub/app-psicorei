import type { SupabaseClient } from "@supabase/supabase-js";

import type { KnowledgeExtraction } from "./schemas";
import { draftSlug, normalizeLabel } from "./utils";

type AdminClient = SupabaseClient;

async function assertNoError(error: { message: string } | null, context: string) {
  if (error) throw new Error(`${context}: ${error.message}`);
}

export async function clearBatchDraftData(
  supabase: AdminClient,
  batchId: string
): Promise<void> {
  const { data: patterns, error: patternsError } = await supabase
    .from("kb_wellness_patterns")
    .select("id")
    .eq("batch_id", batchId);

  await assertNoError(patternsError, "Error listando patrones del lote");

  const patternIds = patterns?.map((p) => p.id) ?? [];

  const { data: symptoms, error: symptomsError } = await supabase
    .from("kb_symptoms")
    .select("id")
    .eq("batch_id", batchId);

  await assertNoError(symptomsError, "Error listando síntomas del lote");

  const symptomIds = symptoms?.map((s) => s.id) ?? [];

  if (symptomIds.length > 0) {
    const { error } = await supabase
      .from("kb_symptom_pattern_links")
      .delete()
      .in("symptom_id", symptomIds);
    await assertNoError(error, "Error limpiando vínculos síntoma-patrón");
  }

  if (patternIds.length > 0) {
    const { error: pairsError } = await supabase
      .from("kb_biomagnetic_pairs")
      .delete()
      .eq("batch_id", batchId);
    await assertNoError(pairsError, "Error limpiando pares");

    const { error: recLinksError } = await supabase
      .from("kb_pattern_recommendation_links")
      .delete()
      .in("pattern_id", patternIds);
    await assertNoError(recLinksError, "Error limpiando vínculos recomendación");

    const { error: symLinksError } = await supabase
      .from("kb_symptom_pattern_links")
      .delete()
      .in("pattern_id", patternIds);
    await assertNoError(symLinksError, "Error limpiando vínculos patrón");
  }

  const { error: recsError } = await supabase
    .from("kb_user_recommendations")
    .delete()
    .eq("batch_id", batchId);
  await assertNoError(recsError, "Error limpiando recomendaciones");

  const { error: patternsDeleteError } = await supabase
    .from("kb_wellness_patterns")
    .delete()
    .eq("batch_id", batchId);
  await assertNoError(patternsDeleteError, "Error limpiando patrones");

  const { error: symptomsDeleteError } = await supabase
    .from("kb_symptoms")
    .delete()
    .eq("batch_id", batchId);
  await assertNoError(symptomsDeleteError, "Error limpiando síntomas");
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
  await clearBatchDraftData(supabase, batchId);

  const symptomIdByLabel = new Map<string, string>();
  const dedupedSymptoms = dedupeByLabel(extraction.symptoms, (s) => s.label_user);

  for (let i = 0; i < dedupedSymptoms.length; i++) {
    const symptom = dedupedSymptoms[i];
    const labelKey = normalizeLabel(symptom.label_user);
    if (symptomIdByLabel.has(labelKey)) continue;

    const slug = draftSlug(batchId, "sym", i + 1);
    const { data, error } = await supabase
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

  for (let i = 0; i < extraction.patterns.length; i++) {
    const pattern = extraction.patterns[i];
    const slug = draftSlug(batchId, "pat", i + 1);
    const { data: patternRow, error: patternError } = await supabase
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

      const { error: linkError } = await supabase
        .from("kb_symptom_pattern_links")
        .insert({
          symptom_id: symptomId,
          pattern_id: patternRow.id,
          match_weight: 1,
        });
      if (linkError) {
        throw new Error(`Error vinculando síntoma: ${linkError.message}`);
      }
    }

    for (const pair of pattern.biomagnetic_pairs ?? []) {
      const { error: pairError } = await supabase.from("kb_biomagnetic_pairs").insert({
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
      const { data: recRow, error: recError } = await supabase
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

      const { error: recLinkError } = await supabase
        .from("kb_pattern_recommendation_links")
        .insert({
          pattern_id: patternRow.id,
          recommendation_id: recRow.id,
        });
      if (recLinkError) {
        throw new Error(`Error vinculando recomendación: ${recLinkError.message}`);
      }
    }
  }

  return {
    symptomCount: dedupedSymptoms.length,
    patternCount: extraction.patterns.length,
    pairCount,
  };
}

function dedupeByLabel<T>(items: T[], getLabel: (item: T) => string): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of items) {
    const key = normalizeLabel(getLabel(item));
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}
