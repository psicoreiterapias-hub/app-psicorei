import type { SupabaseClient } from "@supabase/supabase-js";

import type { KbSymptomRow } from "../schema/question-config";
import { URINARY_CORE_SYMPTOMS, URINARY_CORE_VERSION } from "./urinary-core";

export { URINARY_CORE_VERSION };

export async function ensureUrinaryCoreInKb(
  supabase: SupabaseClient,
  batchId: string | null
): Promise<Map<string, KbSymptomRow>> {
  const byLabel = new Map<string, KbSymptomRow>();

  for (const core of URINARY_CORE_SYMPTOMS) {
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
        slug: `core-urinary-${core.slug}`,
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
        `Error creando síntoma urinario "${core.label}": ${error.message}`
      );
    }

    byLabel.set(core.label.toLowerCase(), inserted);
  }

  return byLabel;
}

export function urinaryCoreAsIncluded(coreByLabel: Map<string, KbSymptomRow>): {
  symptom: KbSymptomRow;
  question: string;
  source: "lexicon";
}[] {
  const items: {
    symptom: KbSymptomRow;
    question: string;
    source: "lexicon";
  }[] = [];

  for (const core of URINARY_CORE_SYMPTOMS) {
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
