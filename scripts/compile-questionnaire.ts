/**
 * Compila manualmente el cuestionario desde la KB activa.
 * Uso: npx tsx scripts/compile-questionnaire.ts [batch-id]
 */
import { createClient } from "@supabase/supabase-js";

import { compileQuestionnaireFromKB } from "../src/lib/questionnaire-engine";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error("Configura NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const batchId = process.argv[2];

async function main() {
  const supabase = createClient(url, key);

  let resolvedBatchId = batchId;

  if (!resolvedBatchId) {
    const { data, error } = await supabase
      .from("kb_import_batches")
      .select("id")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error || !data) {
      console.error("No hay lote publicado. Pasa batch-id como argumento.");
      process.exit(1);
    }
    resolvedBatchId = data.id;
  }

  if (!resolvedBatchId) {
    console.error("batch-id requerido");
    process.exit(1);
  }

  console.log("Compilando cuestionario para batch:", resolvedBatchId);
  const result = await compileQuestionnaireFromKB(supabase, resolvedBatchId);
  console.log(JSON.stringify(result, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
