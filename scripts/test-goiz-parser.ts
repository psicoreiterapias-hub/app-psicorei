import fs from "fs";

import { extractGoizPairsGuide } from "../src/lib/knowledge-importer/extract-goiz-guide";
import { normalizePdfText } from "../src/lib/knowledge-importer/parse-utils";

const raw = fs.readFileSync("tmp-pdf-extract.txt", "utf8");
const lines = normalizePdfText(raw)
  .split("\n")
  .map((l) => l.trim())
  .filter(Boolean);

const start = lines.findIndex(
  (l, i) =>
    /^\s*1\.\s+Timo\s*[–\-]\s*Recto/i.test(l) &&
    /^Relaci[oó]n\s+VIH\s*\(1\)/i.test(lines[i + 1]?.trim() ?? "")
);
const end = lines.findIndex((l) => /^Contraindicaciones Absolutas$/i.test(l.trim()));
console.log("content slice start", start, "end", end, "lines", end - start);

const r = extractGoizPairsGuide(raw);
const nums = new Set(r.patterns.map((p) => p.biomagnetic_pairs[0]?.pair_code));
const missing: number[] = [];
for (let i = 1; i <= 210; i++) {
  if (!nums.has(String(i))) missing.push(i);
}

console.log("patterns before dedupe", r.patterns.length);
console.log("notes", extractGoizPairsGuide(raw).extraction_notes);
