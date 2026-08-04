import fs from "fs";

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

let pass = 0;
const failMissing: string[] = [];
for (const b of blocks) {
  const num = b[0].match(PAIR_NUM)?.[1];
  const body = b.slice(1);
  const hasRel = body.some((l) => RELACION.test(l));
  const hasFpr = body.some((l) => FPR.test(l));
  const hasSym = body.some((l) => /^Sintomatolog[ií]a$/i.test(l));
  if (hasRel && hasFpr && hasSym) pass++;
  else if (num && Number(num) <= 210) {
    failMissing.push(
      `${num}: rel=${hasRel} fpr=${hasFpr} sym=${hasSym} header=${b[0].slice(0, 50)}`
    );
  }
}

console.log("blocks in content", blocks.length, "pass gates", pass);

function parseHeader(block: string[]) {
  const first = block[0].trim();
  const numMatch = PAIR_NUM.exec(first);
  if (!numMatch) return null;
  const num = numMatch[1];
  const rest = numMatch[2].trim();
  const inline = /^(.+?)\s*[–\-]\s*(.+)$/.exec(rest);
  if (inline) return { num, a: inline[1], b: inline[2] };
  if (/[–\-]\s*$/.test(rest) && block[1]) {
    return { num, a: rest.replace(/[–\-]\s*$/, ""), b: block[1] };
  }
  if (block[1] && !/^Relaci/i.test(block[1])) {
    return { num, a: rest, b: block[1] };
  }
  return null;
}

const headerFail: string[] = [];
for (const b of blocks) {
  const body = b.slice(1);
  const hasRel = body.some((l) => RELACION.test(l));
  const hasFpr = body.some((l) => FPR.test(l));
  const hasSym = body.some((l) => /^Sintomatolog[ií]a$/i.test(l));
  if (!hasRel || !hasFpr || !hasSym) continue;
  const h = parseHeader(b);
  const num = b[0].match(PAIR_NUM)?.[1];
  if (!h)
    headerFail.push(`${num}: ${b[0].slice(0, 55)} | L2: ${b[1]?.slice(0, 40) ?? ""}`);
}
console.log("pass gates but header fail", headerFail.length);
console.log(headerFail.join("\n"));
