import { normalizeQuestionKey } from "../plain-language/dedupe-questions";

/** Questions that require a medical diagnosis — hidden from patients. */
const DIAGNOSIS_QUESTION_RE =
  /te han (?:dicho|indicado|mencionado)|te diagnosticaron|seg[uú]n (?:tu|el) m[eé]dico|resultado de (?:an[aá]lisis|laboratorio)|colesterol|dislipidemia|presi[oó]n alta/i;

export function isDiagnosisBasedQuestion(
  questionText: string,
  internalLabel?: string
): boolean {
  if (DIAGNOSIS_QUESTION_RE.test(questionText)) return true;
  if (internalLabel && /dislipidemia|hipertensi[oó]n arterial/i.test(internalLabel)) {
    return DIAGNOSIS_QUESTION_RE.test(questionText);
  }
  return false;
}

/** Patient-friendly chip text overrides (display only — DB unchanged). */
export const DISPLAY_TEXT_OVERRIDES: Record<string, string> = {
  [normalizeQuestionKey("¿A veces te pasa que has subido mucho de peso últimamente?")]:
    "Has aumentado de peso sin cambiar mucho lo que comes",
  [normalizeQuestionKey(
    "¿A veces te pasa que la debilza empieza abajo y sube por las piernas?"
  )]:
    "Sientes las piernas flojas o débiles y eso va subiendo hacia el resto del cuerpo",
};

export function patientChipLabel(questionText: string): string {
  const key = normalizeQuestionKey(questionText);
  const override = DISPLAY_TEXT_OVERRIDES[key];
  if (override) return override;

  let s = questionText.trim();
  s = s.replace(/^¿\s*/, "").replace(/\?\s*$/, "");
  s = s.replace(/^a veces te pasa que\s+/i, "");
  if (s.length > 0) s = s.charAt(0).toUpperCase() + s.slice(1);
  return s.replace(/\.$/, "");
}

export interface QuestionGroupDef {
  id: string;
  label: string;
  matchers: string[];
}

function m(...phrases: string[]): string[] {
  return phrases.map((p) => normalizeQuestionKey(p));
}

export const DIGESTIVE_GROUPS: QuestionGroupDef[] = [
  {
    id: "eating",
    label: "Molestias al comer",
    matchers: m(
      "te duele o sientes pesado el estómago después de comer",
      "te duele la panza o el estómago",
      "vomitas o te sientes mal al comer",
      "te dan ganas de vomitar",
      "casi no tienes ganas de comer"
    ),
  },
  {
    id: "acidity",
    label: "Acidez y reflujo",
    matchers: m(
      "te arde el pecho o la garganta después de comer",
      "te arde el estómago o el pecho después de comer",
      "después de comer te sube ardor o comida hacia la garganta",
      "te regresa la comida hacia la boca"
    ),
  },
  {
    id: "bloating",
    label: "Panza hinchada y gases",
    matchers: m(
      "tu panza se hincha o tienes muchos gases",
      "tu panza se hincha o se siente llena como un globo",
      "tu panza se hincha o se siente llena"
    ),
  },
  {
    id: "bowel",
    label: "Evacuaciones",
    matchers: m(
      "haces popó líquido o vas al baño muchas veces",
      "tienes diarrea que no se quita, dolor de panza o sangre en el popó",
      "te cuesta hacer popó o vas poco al baño"
    ),
  },
  {
    id: "liver",
    label: "Hígado y vesícula",
    matchers: m(
      "te duele o sientes pesado el lado derecho de la panza",
      "tu pipí sale mucho más oscura de lo normal",
      "tu popó sale muy clara, blanca o sin color",
      "tu piel o el blanco de tus ojos se ven amarillos"
    ),
  },
];

export const RESPIRATORY_GROUPS: QuestionGroupDef[] = [
  {
    id: "nose",
    label: "Nariz",
    matchers: m(
      "tienes la nariz tapada o llena de mocos",
      "se te escurre la nariz con frecuencia",
      "te moqueas mucho o se te escurre la nariz"
    ),
  },
  {
    id: "cough",
    label: "Tos",
    matchers: m("tienes tos", "al toser te sale flema o mocos", "tienes tos fuerte"),
  },
  {
    id: "breathing",
    label: "Respiración",
    matchers: m(
      "te falta el aire",
      "sientes el pecho apretado o te cuesta respirar",
      "te duele el pecho"
    ),
  },
  {
    id: "other-resp",
    label: "Otros",
    matchers: m("tienes mal aliento con frecuencia"),
  },
];

export const NERVOUS_GROUPS: QuestionGroupDef[] = [
  {
    id: "memory",
    label: "Memoria",
    matchers: m("olvid", "memoria", "amnesia", "se te olvidan"),
  },
  {
    id: "balance",
    label: "Equilibrio",
    matchers: m("te mareas", "da vueltas"),
  },
  {
    id: "focus",
    label: "Concentración",
    matchers: m("te cuesta prestar atención", "te cuesta pensar claro"),
  },
  {
    id: "pain-head",
    label: "Dolor",
    matchers: m("te duele la cabeza", "te duele detrás del ojo"),
  },
  {
    id: "sensitivity",
    label: "Sensibilidad",
    matchers: m("hormigueo", "adormecimiento", "te tiemblan"),
  },
];

export const ENDOCRINE_GROUPS: QuestionGroupDef[] = [
  {
    id: "weight",
    label: "Peso",
    matchers: m(
      "has aumentado de peso",
      "has subido mucho de peso",
      "has bajado de peso"
    ),
  },
  {
    id: "thirst-urine",
    label: "Sed y pipí",
    matchers: m("mucha sed", "pipí muchas más veces", "mucha hambre"),
  },
  {
    id: "appetite",
    label: "Hambre",
    matchers: m("mucha hambre todo el tiempo", "no tienes ganas de comer"),
  },
  {
    id: "tired",
    label: "Cansancio",
    matchers: m("muy cansado", "sin fuerzas"),
  },
];

export const ENERGY_GROUPS: QuestionGroupDef[] = [
  {
    id: "tired",
    label: "Cansancio",
    matchers: m(
      "muy cansado",
      "sin fuerzas",
      "sin energía",
      "fatiga",
      "adinamia",
      "malestar general"
    ),
  },
  {
    id: "sleep",
    label: "Sueño",
    matchers: m(
      "duermes mal",
      "dormirte",
      "despiertas mucho",
      "insomnio",
      "mucho sueño durante el día",
      "sueño"
    ),
  },
];

export const SECTION_GROUPS: Record<string, QuestionGroupDef[]> = {
  digestive: DIGESTIVE_GROUPS,
  respiratory: RESPIRATORY_GROUPS,
  nervous: NERVOUS_GROUPS,
  endocrine: ENDOCRINE_GROUPS,
  energy: ENERGY_GROUPS,
};

export const UNIFIED_MEMORY_QUESTION =
  "¿A veces te pasa que olvidas cosas recientes o lo que acabas de hacer?";

export const MEMORY_MERGE_RE = /olvid|memoria|amnesia|se te olvidan/i;

export function questionSortKey(
  questionText: string,
  groups: QuestionGroupDef[]
): number {
  const key = normalizeQuestionKey(questionText);
  let idx = 0;
  for (const group of groups) {
    for (const matcher of group.matchers) {
      if (key.includes(matcher) || matcher.includes(key)) return idx;
      idx += 1;
    }
    idx += 10;
  }
  return 9000;
}

export function matchQuestionToGroup(
  questionText: string,
  groups: QuestionGroupDef[]
): QuestionGroupDef | null {
  const key = normalizeQuestionKey(questionText);
  for (const group of groups) {
    for (const matcher of group.matchers) {
      if (key.includes(matcher) || matcher.includes(key)) return group;
    }
  }
  return null;
}
