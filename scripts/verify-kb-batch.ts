/**
 * Verifica integridad post-publicación de un lote KB.
 * Uso: npx tsx scripts/verify-kb-batch.ts [batch-id]
 */
import { createClient } from "@supabase/supabase-js";

const batchId = process.argv[2] ?? "c2f0f507-b1a7-43ac-921b-9460f2f35b17";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error(
    "Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env.local"
  );
  process.exit(1);
}

const supabase = createClient(url, key);

async function count(table: string, filter: { column: string; value: string }) {
  const { count, error } = await supabase
    .from(table)
    .select("*", { count: "exact", head: true })
    .eq(filter.column, filter.value);
  if (error) throw new Error(`${table}: ${error.message}`);
  return count ?? 0;
}

async function main() {
  console.log(`\nVerificando lote: ${batchId}\n`);

  const { data: batch, error: batchErr } = await supabase
    .from("kb_import_batches")
    .select("id, source_filename, status, published_at, reviewed_by, error_message")
    .eq("id", batchId)
    .maybeSingle();

  if (batchErr) throw new Error(batchErr.message);
  if (!batch) {
    console.error("Lote no encontrado.");
    process.exit(1);
  }

  console.log("--- Lote ---");
  console.log(`  Archivo:    ${batch.source_filename}`);
  console.log(`  Estado:     ${batch.status}`);
  console.log(`  Publicado:  ${batch.published_at ?? "—"}`);
  if (batch.error_message) console.log(`  Error:      ${batch.error_message}`);

  const symptoms = await count("kb_symptoms", { column: "batch_id", value: batchId });
  const patterns = await count("kb_wellness_patterns", {
    column: "batch_id",
    value: batchId,
  });
  const pairs = await count("kb_biomagnetic_pairs", {
    column: "batch_id",
    value: batchId,
  });
  const recs = await count("kb_user_recommendations", {
    column: "batch_id",
    value: batchId,
  });

  const activeSymptoms = await countActive("kb_symptoms", batchId);
  const activePatterns = await countActive("kb_wellness_patterns", batchId);
  const activePairs = await countActive("kb_biomagnetic_pairs", batchId);
  const activeRecs = await countActive("kb_user_recommendations", batchId);

  console.log("\n--- Conteos (esperado Goiz Nivel 1) ---");
  printRow("Patrones", patterns, activePatterns, 210);
  printRow("Pares biomagnéticos", pairs, activePairs, 210);
  printRow("Síntomas", symptoms, activeSymptoms, "~305");
  printRow("Recomendaciones usuario", recs, activeRecs, "≥210");

  const { data: patternRows } = await supabase
    .from("kb_wellness_patterns")
    .select("id, internal_reference, is_active")
    .eq("batch_id", batchId);

  const patternIds = patternRows?.map((p) => p.id) ?? [];

  const { count: linkCount } = await supabase
    .from("kb_symptom_pattern_links")
    .select("*", { count: "exact", head: true })
    .in(
      "pattern_id",
      patternIds.length ? patternIds : ["00000000-0000-0000-0000-000000000000"]
    );

  const { count: recLinkCount } = await supabase
    .from("kb_pattern_recommendation_links")
    .select("*", { count: "exact", head: true })
    .in(
      "pattern_id",
      patternIds.length ? patternIds : ["00000000-0000-0000-0000-000000000000"]
    );

  console.log(`\n  Vinculos sintoma-patron:     ${linkCount ?? 0}`);
  console.log(`  Vinculos patron-recomend.:   ${recLinkCount ?? 0}`);

  const { data: allPairs } = await supabase
    .from("kb_biomagnetic_pairs")
    .select("id, pair_code, therapist_recommendations, observations")
    .eq("batch_id", batchId);

  const pairsWithTherapistRecs = allPairs?.filter(
    (p) => p.therapist_recommendations != null && p.therapist_recommendations !== ""
  );
  const pairsWithObs = allPairs?.filter(
    (p) => p.observations != null && p.observations !== ""
  );

  console.log(
    `\n  Pares con recom. terapeuta:  ${pairsWithTherapistRecs?.length ?? 0}`
  );
  console.log(`  Pares con observaciones:     ${pairsWithObs?.length ?? 0}`);

  const codes = new Set(
    (
      await supabase
        .from("kb_biomagnetic_pairs")
        .select("pair_code")
        .eq("batch_id", batchId)
        .eq("is_active", true)
    ).data?.map((p) => p.pair_code) ?? []
  );

  const missing: number[] = [];
  for (let n = 1; n <= 210; n++) {
    if (!codes.has(String(n))) missing.push(n);
  }

  console.log("\n--- Pares faltantes (1–210) ---");
  console.log(
    missing.length === 0
      ? "  Ninguno ✓"
      : `  ${missing.length}: ${missing.slice(0, 20).join(", ")}${missing.length > 20 ? "…" : ""}`
  );

  const patternsNoSymptoms: string[] = [];
  for (const p of patternRows ?? []) {
    const { count: c } = await supabase
      .from("kb_symptom_pattern_links")
      .select("*", { count: "exact", head: true })
      .eq("pattern_id", p.id);
    if ((c ?? 0) === 0) patternsNoSymptoms.push(p.internal_reference ?? p.id);
  }

  console.log("\n--- Patrones sin síntomas vinculados ---");
  console.log(
    patternsNoSymptoms.length === 0
      ? "  Ninguno ✓"
      : `  ${patternsNoSymptoms.length}: ${patternsNoSymptoms.slice(0, 5).join("; ")}…`
  );

  const ok =
    batch.status === "published" &&
    batch.published_at &&
    patterns === 210 &&
    pairs === 210 &&
    activePatterns === 210 &&
    activePairs === 210 &&
    missing.length === 0 &&
    patternsNoSymptoms.length === 0;

  console.log(
    ok
      ? "\n✅ Verificación OK — el lote parece completo y publicado."
      : "\n⚠️  Revisa los puntos marcados arriba."
  );
}

function printRow(
  label: string,
  total: number,
  active: number,
  expected: number | string
) {
  const activeOk = total > 0 && active === total;
  console.log(
    `  ${label.padEnd(24)} ${String(total).padStart(4)} total | ${String(active).padStart(4)} activos | esperado ${expected}${activeOk ? " ✓" : ""}`
  );
}

async function countActive(table: string, batchId: string) {
  const { count, error } = await supabase
    .from(table)
    .select("*", { count: "exact", head: true })
    .eq("batch_id", batchId)
    .eq("is_active", true);
  if (error) throw new Error(`${table} active: ${error.message}`);
  return count ?? 0;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
