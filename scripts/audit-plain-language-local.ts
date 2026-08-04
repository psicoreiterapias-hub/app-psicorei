/**
 * Local audit — no DB. Lists how Goiz symptoms resolve to patient questions.
 */
import fs from "fs";

import { extractGoizPairsGuide } from "../src/lib/knowledge-importer/extract-goiz-guide";
import { resolvePlainLanguage } from "../src/lib/questionnaire-engine/plain-language/lexicon";

const raw = fs.readFileSync("tmp-pdf-extract.txt", "utf8");
const r = extractGoizPairsGuide(raw);

const labels = [...new Set(r.symptoms.map((s) => s.label_user))].sort();
const included: string[] = [];
const excluded: string[] = [];

for (const label of labels) {
  const d = resolvePlainLanguage(label);
  if (d.action === "ask") included.push(`${label} → ${d.question}`);
  else excluded.push(`${label} → ${d.reason}`);
}

console.log(`Unique symptoms: ${labels.length}`);
console.log(`Included: ${included.length} | Excluded: ${excluded.length}`);
console.log("\n--- Included ---");
included.forEach((x) => console.log(" ", x));
console.log("\n--- Excluded ---");
excluded.forEach((x) => console.log(" ", x));
