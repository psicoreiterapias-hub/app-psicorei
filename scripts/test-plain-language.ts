import { resolvePlainLanguage } from "../src/lib/questionnaire-engine/plain-language/lexicon";

const samples = [
  "Coluria",
  "Dislipidemia",
  "Esteatosis Hepática",
  "Dolor abdominal",
  "Distensión abdominal",
  "Diarrea",
  "Acolia",
  "Dispepsia",
  "Leucorrea",
  "Enf. Chron",
  "Amebiasis Intestinal",
  "Hepatitis A",
  "Síntomas Gastrointestinales",
  "VIH",
  "Cefalea",
  "IVU",
  "Asintomático",
  "Escherichia Coli",
  "Tos",
  "Meteorismo",
];

for (const s of samples) {
  const d = resolvePlainLanguage(s);
  if (d.action === "ask") {
    console.log(`ASK  [${d.source}] ${s}`);
    console.log(`     → ${d.question}`);
  } else {
    console.log(`SKIP [${d.reason}] ${s}`);
  }
}
