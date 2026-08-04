import { organizeQuestionnaireForPatient } from "../src/lib/questionnaire-engine/patient-ux/organize-questionnaire";
import { isDiagnosisBasedQuestion } from "../src/lib/questionnaire-engine/patient-ux/question-catalog";
import type { RuntimeSection } from "../src/lib/questionnaire-engine/runtime/build-questionnaire";

function q(text: string, slug = "digestive") {
  return {
    id: text.slice(0, 8),
    symptom_id: text.slice(0, 8),
    question_text: text,
    secondary_question_text: null,
    description: slug,
    input_type: "boolean",
    order_index: 0,
    is_required: false,
    is_visible: true,
    clinical_weight: 1,
    config: { followups: [] },
  };
}

function section(slug: string, questions: ReturnType<typeof q>[]): RuntimeSection {
  return {
    id: slug,
    slug,
    label: slug,
    sort_order: 0,
    questions,
  };
}

const mock: RuntimeSection[] = [
  section("digestive", [
    q("¿A veces te pasa que te duele la panza o el estómago?"),
    q("¿A veces te pasa que tu panza se hincha o tienes muchos gases?"),
    q("¿A veces te pasa que haces popó líquido o vas al baño muchas veces?"),
    q("¿A veces te pasa que te arde el pecho o la garganta después de comer?"),
    q("¿Te han dicho que tienes colesterol alto?"),
  ]),
  section("nervous", [
    q("¿A veces se te olvidan cosas recientes?", "nervous"),
    q("¿A veces olvidas lo que acabas de hacer?", "nervous"),
    q("¿A veces te duele la cabeza?", "nervous"),
  ]),
  section("endocrine", [
    q("¿A veces te pasa que has subido mucho de peso últimamente?", "endocrine"),
    q("¿Te han dicho que tienes mucho colesterol?", "endocrine"),
    q("¿A veces tienes mucha sed?", "endocrine"),
  ]),
  section("sleep", [q("¿A veces duermes mal o te cuesta dormirte?", "sleep")]),
  section("energy", [q("¿A veces te sientes muy cansado durante el día?", "energy")]),
  section("stress", [q("¿A veces te sientes tenso o estresado?", "stress")]),
  section("emotional", [q("¿A veces te sientes triste o deprimido?", "emotional")]),
];

const organized = organizeQuestionnaireForPatient(mock);

console.log("=== SECCIONES ORGANIZADAS ===\n");
for (const s of organized) {
  console.log(`## ${s.patientTitle} (${s.slug})`);
  console.log(`   Puerta: ${s.gateQuestion}`);
  for (const g of s.groups) {
    if (g.label) console.log(`   [${g.label}]`);
    for (const qn of g.questions) {
      console.log(
        `     • ${qn.question_text.replace(/^¿A veces te pasa que /i, "").replace(/\?$/, "")}`
      );
    }
  }
  console.log();
}

const filtered = mock
  .flatMap((s) => s.questions)
  .filter((qn) => isDiagnosisBasedQuestion(qn.question_text));
console.log(`Preguntas de diagnóstico filtradas: ${filtered.length} (esperado ≥2)`);
console.log(`Secciones finales: ${organized.length} (sleep+stress fusionadas)`);
console.log(
  `Memoria unificada: ${
    organized.find((s) => s.slug === "nervous")?.questions.length === 2
      ? "OK"
      : "REVISAR"
  }`
);
