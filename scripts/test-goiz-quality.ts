import fs from "fs";

import { extractGoizPairsGuide } from "../src/lib/knowledge-importer/extract-goiz-guide";

const raw = fs.readFileSync("tmp-pdf-extract.txt", "utf8");
const r = extractGoizPairsGuide(raw);
const noSym = r.patterns.filter((p) => p.linked_symptoms.length === 0);
const lowSym = r.patterns.filter(
  (p) => p.linked_symptoms.length > 0 && p.linked_symptoms.length <= 2
);
console.log("patterns", r.patterns.length, "symptoms", r.symptoms.length);
console.log(
  "no symptoms",
  noSym.length,
  noSym.slice(0, 8).map((p) => p.internal_reference)
);
console.log("low symptoms (<=2)", lowSym.length);
const bad = r.symptoms.filter((s) =>
  /^(?:F|R|P)\s|Pg\.|Relaci|Rastreo|Protocolo/i.test(s.label_user)
);
console.log(
  "bad symptom labels",
  bad.length,
  bad.slice(0, 10).map((s) => s.label_user)
);
const short = r.symptoms.filter((s) => s.label_user.length < 5);
console.log(
  "very short symptoms",
  short.length,
  short.slice(0, 15).map((s) => s.label_user)
);
