import fs from "fs";

import { debugParsePairHeader } from "../src/lib/knowledge-importer/extract-goiz-guide";
import { normalizePdfText } from "../src/lib/knowledge-importer/parse-utils";

const PAIR_NUM = /^\s*(\d{1,3})\.\s+(.+)$/;
const RELACION = /^Relaci[oó]n\s+(.+)$/i;
const FPR = /^[FPR]\s+[√✓]+$/;

const raw = fs.readFileSync("tmp-pdf-extract.txt", "utf8");
const lines = normalizePdfText(raw)
  .split("\n")
  .map((l) => l.trim())
  .filter(Boolean)
  .filter((l) => !/^Pg\.\s*\d+/.test(l) && !/GOIZ TM INTELLECTUAL/i.test(l));

const start = lines.findIndex(
  (l, i) =>
    /^\s*1\.\s+Timo\s*[–\-]\s*Recto/i.test(l) &&
    /^Relaci[oó]n\s+VIH\s*\(1\)/i.test(lines[i + 1]?.trim() ?? "")
);
const end = lines.findIndex((l) => /^Contraindicaciones Absolutas$/i.test(l.trim()));
const content = lines.slice(start, end);

const blocks: string[][] = [];
let cur: string[] = [];
for (const line of content) {
  if (PAIR_NUM.test(line.trim())) {
    if (cur.length) blocks.push(cur);
    cur = [line.trim()];
  } else if (cur.length) cur.push(line);
}
if (cur.length) blocks.push(cur);

const headerFail: string[] = [];
for (const b of blocks) {
  const body = b.slice(1);
  if (!body.some((l) => RELACION.test(l))) continue;
  if (!body.some((l) => FPR.test(l))) continue;
  if (!body.some((l) => /^Sintomatolog[ií]a$/i.test(l))) continue;
  if (!debugParsePairHeader(b)) {
    const num = b[0].match(PAIR_NUM)?.[1];
    headerFail.push(`${num}: ${b[0]} | L2=${b[1] ?? ""}`);
  }
}

console.log("header parse failures", headerFail.length);
console.log(headerFail.join("\n"));
