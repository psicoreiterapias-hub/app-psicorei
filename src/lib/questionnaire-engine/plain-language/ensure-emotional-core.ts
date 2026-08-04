import type { SupabaseClient } from "@supabase/supabase-js";

import type { KbSymptomRow } from "../schema/question-config";
import { EMOTIONAL_CORE_SYMPTOMS, type EmotionalCoreItem } from "./emotional-core";

export const EMOTIONAL_CORE_VERSION = "ec-1.0.0";

export async function ensureEmotionalCoreInKb(
  supabase: SupabaseClient,
  batchId: string | null
): Promise<Map<string, KbSymptomRow>> {
  const byLabel = new Map<string, KbSymptomRow>();

  for (const core of EMOTIONAL_CORE_SYMPTOMS) {
    const { data: existing } = await supabase
      .from("kb_symptoms")
      .select(
        "id, slug, label_user, label_internal, category, version, updated_at, batch_id"
      )
      .eq("is_active", true)
      .ilike("label_user", core.label)
      .maybeSingle();

    if (existing) {
      byLabel.set(core.label.toLowerCase(), existing);
      continue;
    }

    const { data: inserted, error } = await supabase
      .from("kb_symptoms")
      .insert({
        slug: `core-emotional-${core.slug}`,
        label_user: core.label,
        label_internal: core.label,
        category: core.category,
        aliases: [],
        is_active: true,
        batch_id: batchId,
      })
      .select(
        "id, slug, label_user, label_internal, category, version, updated_at, batch_id"
      )
      .single();

    if (error) {
      throw new Error(
        `Error creando síntoma emocional "${core.label}": ${error.message}`
      );
    }

    byLabel.set(core.label.toLowerCase(), inserted);
  }

  return byLabel;
}

export function emotionalCoreAsIncluded(coreByLabel: Map<string, KbSymptomRow>): {
  symptom: KbSymptomRow;
  question: string;
  source: "lexicon";
}[] {
  const items: {
    symptom: KbSymptomRow;
    question: string;
    source: "lexicon";
  }[] = [];

  for (const core of EMOTIONAL_CORE_SYMPTOMS) {
    const symptom = coreByLabel.get(core.label.toLowerCase());
    if (!symptom) continue;
    items.push({
      symptom,
      question: core.question,
      source: "lexicon",
    });
  }

  return items;
}

export function mergeIncludedWithEmotionalCore<
  T extends { symptom: KbSymptomRow; question: string },
>(included: T[], coreItems: T[]): T[] {
  const seenQuestions = new Set(included.map((i) => i.question.trim().toLowerCase()));
  const seenSymptoms = new Set(included.map((i) => i.symptom.id));
  const merged = [...included];

  for (const item of coreItems) {
    if (seenSymptoms.has(item.symptom.id)) continue;
    const key = item.question.trim().toLowerCase();
    if (seenQuestions.has(key)) continue;
    merged.push(item);
    seenQuestions.add(key);
    seenSymptoms.add(item.symptom.id);
  }

  return merged;
}
