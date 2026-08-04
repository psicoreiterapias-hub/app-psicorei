import { extractGoizPairsGuide } from "../src/lib/knowledge-importer/extract-goiz-guide";

const sample = `
34. Colon Descendente – Hígado
Relación Hepatitis A
F √√√
P √√
R √√√
Sintomatología
Síntomas Gastrointestinales
   - Dolor abdominal
   - Distensión abdominal
   - Diarrea
   - Meteorismo
Síntomas Generales
Esteatosis Hepática
Dislipidemia
Recomendaciones
Generales
Cuidado de la Alimentación
Durante los rastreos del Dr. Isaac Goiz Durán responde como Bacteria (Pasteurella)
`;

const wrapped = "GUÍA DE PARES BIOMAGNÉTICOS\n" + sample.repeat(1);
const startPad = "1. Timo – Recto\nRelación VIH (1)\nF √\n";
const endPad = "\nContraindicaciones Absolutas";
const text = startPad + sample + endPad;

const r = extractGoizPairsGuide(text);
const p = r.patterns.find((x) => x.biomagnetic_pairs[0]?.pair_code === "34");

if (!p) {
  console.error("Par 34 no encontrado");
  process.exit(1);
}

console.log("internal_reference:", p.internal_reference);
console.log("wellness_area:", p.wellness_area);
console.log("user_description:", p.user_description);
console.log("linked_symptoms:", p.linked_symptoms);
console.log("therapist_notes:", p.therapist_notes);
console.log("observations:", p.biomagnetic_pairs[0]?.observations);
console.log(
  "therapist_recommendations:",
  p.biomagnetic_pairs[0]?.therapist_recommendations
);
console.log(
  "user_recommendations:",
  p.user_recommendations.map((r) => r.body)
);

const dislip = r.symptoms.find((s) => s.label_user === "Dislipidemia");
console.log("\nDislipidemia category:", dislip?.category);

const ok =
  p.internal_reference.startsWith("Hepatitis A") &&
  p.linked_symptoms.includes("Dislipidemia") &&
  p.linked_symptoms.includes("Dolor abdominal") &&
  dislip?.category === "Síntomas generales" &&
  p.biomagnetic_pairs[0]?.observations?.includes("Colon Descendente");

console.log(ok ? "\nOK v3 model" : "\nFAIL");
