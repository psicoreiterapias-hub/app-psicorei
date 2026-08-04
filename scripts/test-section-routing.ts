import { resolveSectionForSymptom } from "../src/lib/questionnaire-engine/compiler/section-resolver";
import { normalizeQuestionKey } from "../src/lib/questionnaire-engine/plain-language/dedupe-questions";

const sections = [
  { id: "g", slug: "general", label: "General", sort_order: 999 },
  { id: "n", slug: "nervous", label: "Nervioso", sort_order: 30 },
  { id: "e", slug: "energy", label: "Energía", sort_order: 120 },
  { id: "s", slug: "sleep", label: "Sueño", sort_order: 110 },
];
const map = new Map(sections.map((s) => [s.id, s]));
const mappings = [
  { pattern: "sueño", section_id: "s", priority: 100 },
  { pattern: "sueno", section_id: "s", priority: 100 },
  { pattern: "neurol", section_id: "n", priority: 100 },
  { pattern: "*", section_id: "g", priority: 0 },
];

const routing = [
  ["Verrugas", "Síntomas generales"],
  ["Asociado a Verrugas", "Síntomas neurológicos"],
  ["Insomnio", "Síntomas generales"],
  ["Alteraciones del sueño", "Síntomas generales"],
  ["Somnolencia", "Síntomas generales"],
];

console.log("--- Section routing ---");
for (const [label, cat] of routing) {
  const sec = resolveSectionForSymptom(label, cat, mappings, map, "g");
  console.log(label, "->", sec.slug);
}

const q = "¿A veces te pasa que te salen verrugas en la piel?";
const keys = new Set(
  ["Verrugas", "Asociado a Verrugas"].map(() => normalizeQuestionKey(q))
);
console.log("\nSame question text for verrugas variants:", keys.size === 1);
