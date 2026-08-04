/**
 * Lexicon v2 — solo sintomatología en lenguaje infantil.
 * Diagnósticos y términos técnicos quedan en KB (label_internal) para el terapeuta.
 */
import { childQuestion, childQuestionShort } from "./simple-question";
import { EXTRA_SYMPTOM_PHRASES } from "./symptom-phrases";

export const PLAIN_LANGUAGE_VERSION = "pl-2.1.1";

/** Término técnico → pregunta sencilla (basada en la sensación, no en el nombre médico) */
const CORE_SYMPTOM_PHRASES: Record<string, string> = {
  // —— Digestivo (como en manual: dolor, distensión, diarrea) ——
  "dolor abdominal": childQuestionShort("te duele la panza o el estómago"),
  "distensión abdominal": childQuestion(
    "tu panza se hincha o se siente llena como un globo"
  ),
  "distension abdominal": childQuestion(
    "tu panza se hincha o se siente llena como un globo"
  ),
  meteorismo: childQuestion("tu panza se hincha o tienes muchos gases"),
  diarrea: childQuestion("haces popó líquido o vas al baño muchas veces"),
  estreñimiento: childQuestion("te cuesta hacer popó o vas poco al baño"),
  estrenimiento: childQuestion("te cuesta hacer popó o vas poco al baño"),
  náusea: childQuestion("te dan ganas de vomitar"),
  nausea: childQuestion("te dan ganas de vomitar"),
  náuseas: childQuestion("te dan ganas de vomitar"),
  nauseas: childQuestion("te dan ganas de vomitar"),
  vómito: childQuestionShort("vomitas o te sientes mal al comer"),
  vomito: childQuestionShort("vomitas o te sientes mal al comer"),
  vómitos: childQuestionShort("vomitas o te sientes mal al comer"),
  vomitos: childQuestionShort("vomitas o te sientes mal al comer"),
  acolia: childQuestion("tu popó sale muy clara, blanca o sin color"),
  acholia: childQuestion("tu popó sale muy clara, blanca o sin color"),
  dispepsia: childQuestion("te duele o sientes pesado el estómago después de comer"),
  pirosis: childQuestion("te arde el pecho o la garganta después de comer"),
  "acidez estomacal": childQuestion("te arde el estómago o el pecho después de comer"),
  flatulencia: childQuestion("tienes muchos gases"),
  "dolor epigástrico": childQuestionShort(
    "te duele arriba del estómago, donde comienza la panza"
  ),
  "dolor epigastrico": childQuestionShort(
    "te duele arriba del estómago, donde comienza la panza"
  ),
  cuci: childQuestion(
    "tienes diarrea que no se quita, dolor de panza o sangre en el popó"
  ),

  // —— Hepático / orina ——
  coluria: childQuestion("tu pipí sale mucho más oscura de lo normal"),
  ictericia: childQuestion("tu piel o el blanco de tus ojos se ven amarillos"),
  "esteatosis hepática": childQuestion(
    "te duele o sientes pesado el lado derecho de la panza"
  ),
  "esteatosis hepatica": childQuestion(
    "te duele o sientes pesado el lado derecho de la panza"
  ),
  dislipidemia: childQuestion(
    "te han dicho que tienes mucho colesterol o grasa en la sangre"
  ),

  // —— Respiratorio ——
  tos: childQuestionShort("tienes tos"),
  "-tos": childQuestionShort("tienes tos"),
  disnea: childQuestion("te falta el aire o te cansas al subir escaleras o jugar"),
  "dificultad respiratoria": childQuestion("te falta el aire con facilidad"),
  "congestión nasal": childQuestion("tienes la nariz tapada o llena de mocos"),
  "congestion nasal": childQuestion("tienes la nariz tapada o llena de mocos"),
  "secreción nasal": childQuestion("te moqueas mucho o se te escurre la nariz"),
  "secrecion nasal": childQuestion("te moqueas mucho o se te escurre la nariz"),
  expectoración: childQuestion("al toser te sale flema o mocos"),
  expectoracion: childQuestion("al toser te sale flema o mocos"),
  "dolor torácico": childQuestionShort("te duele el pecho"),
  "dolor toracico": childQuestionShort("te duele el pecho"),

  // —— Neurológico ——
  cefalea: childQuestionShort("te duele la cabeza"),
  "dolor de cabeza": childQuestionShort("te duele la cabeza"),
  mareo: childQuestion("te mareas o sientes que todo da vueltas"),
  mareos: childQuestion("te mareas o sientes que todo da vueltas"),
  vértigo: childQuestion("sientes que todo da vueltas alrededor de ti"),
  vertigo: childQuestion("sientes que todo da vueltas alrededor de ti"),
  temblor: childQuestion("te tiemblan las manos o alguna parte del cuerpo"),
  temblores: childQuestion("te tiemblan las manos o alguna parte del cuerpo"),
  parestesias: childQuestion("sientes hormigueo o adormecimiento en manos o pies"),
  hormigueo: childQuestion("sientes hormigueo en alguna parte del cuerpo"),

  // —— Musculoesquelético ——
  gonalgia: childQuestionShort("te duelen las rodillas"),
  "gonalgia de rodilla unilateral": childQuestion(
    "te duele más una rodilla que la otra"
  ),
  artralgia: childQuestionShort("te duelen las articulaciones o las rodillas"),
  mialgia: childQuestionShort("te duelen los músculos"),
  "dolor lumbar": childQuestionShort("te duele la espalda baja"),
  "dolor cervical": childQuestionShort("te duele o sientes rígido el cuello"),
  "dolor articular": childQuestionShort("te duelen las articulaciones"),
  "dolor muscular": childQuestionShort("te duelen los músculos"),

  // —— Urinario / genital ——
  ivu: childQuestion("te arde o duele cuando haces pipí"),
  "infección urinaria": childQuestion("te arde o duele cuando haces pipí"),
  "infeccion urinaria": childQuestion("te arde o duele cuando haces pipí"),
  "infección vaginal": childQuestion("te pica o molesta la parte íntima"),
  "infeccion vaginal": childQuestion("te pica o molesta la parte íntima"),
  leucorrea: childQuestion("has notado flujo blanco o líquido en tu ropa interior"),
  leukorrhea: childQuestion("has notado flujo blanco o líquido en tu ropa interior"),
  disuria: childQuestion("te arde o duele cuando haces pipí"),
  poliuria: childQuestion("vas al baño a hacer pipí muchas más veces de lo normal"),
  nicturia: childQuestion("te levantas varias veces en la noche a hacer pipí"),

  // —— Piel ——
  acné: childQuestion("te salen granitos o espinillas en la cara o el cuerpo"),
  acne: childQuestion("te salen granitos o espinillas en la cara o el cuerpo"),
  prurito: childQuestion("te pica la piel con frecuencia"),
  picazón: childQuestion("te pica la piel"),
  picazon: childQuestion("te pica la piel"),
  exantema: childQuestion("te salen manchas o ronchas en la piel"),
  psoriasis: childQuestion("tienes parches de piel seca, roja o que pica mucho"),

  // —— General ——
  fiebre: childQuestion("te sientes caliente, con fiebre o enfermo"),
  astenia: childQuestion("te sientes muy cansado sin haber hecho mucho"),
  fatiga: childQuestion("te sientes muy cansado casi todo el día"),
  cansancio: childQuestion("te sientes muy cansado casi todo el día"),
  anorexia: childQuestion("casi no tienes ganas de comer"),
  "pérdida de apetito": childQuestion("casi no tienes ganas de comer"),
  "perdida de apetito": childQuestion("casi no tienes ganas de comer"),
  "pérdida de peso": childQuestion("has bajado de peso sin querer"),
  "perdida de peso": childQuestion("has bajado de peso sin querer"),
  "sudoración nocturna": childQuestion("te despiertas sudando por la noche"),
  "sudoracion nocturna": childQuestion("te despiertas sudando por la noche"),

  // —— Emocional / sueño ——
  ansiedad: childQuestion("te sientes nervioso o preocupado con frecuencia"),
  depresión: childQuestion("te sientes triste o sin ganas de hacer nada"),
  depresion: childQuestion("te sientes triste o sin ganas de hacer nada"),
  insomnio: childQuestion("te cuesta dormirte o te despiertas mucho en la noche"),
  estrés: childQuestion("te sientes tenso o estresado"),
  estres: childQuestion("te sientes tenso o estresado"),
  irritabilidad: childQuestion("te enojas o te irritas con facilidad"),
  "irritabilidad / enojo": childQuestion("te enojas o te irritas con facilidad"),

  // —— Metabólico ——
  obesidad: childQuestion("has subido mucho de peso últimamente"),
  hipotiroidismo: childQuestion(
    "te sientes cansado, con frío o engordas con facilidad"
  ),
  hipertiroidismo: childQuestion(
    "te sientes nervioso, sudas mucho o el corazón te late muy fuerte"
  ),

  // —— Inmunológico (desde manual) ——
  "disminución de la respuesta inmunitaria en zona pélvica": childQuestion(
    "te enfermas seguido de la parte de abajo (pipí o partes íntimas)"
  ),
  "favorece infecciones genitourinarias": childQuestion(
    "te enfermas seguido de pipí o partes íntimas"
  ),
};

export const TECHNICAL_TO_PLAIN_QUESTION: Record<string, string> = {
  ...CORE_SYMPTOM_PHRASES,
  ...EXTRA_SYMPTOM_PHRASES,
};

const META_CATEGORY_RE =
  /^s[ií]ntomas?\s+(generales?|gastrointestinales?|respiratorios?|neurológicos?|neurologicos?|dermatológicos?|dermatologicos?|urológicos?|urologicos?|ginecológicos?|ginecologicos?|inmunológicos?|inmunologicos?|musculoesqueléticos?|musculoesqueleticos?|tropicales?|emocionales?)\s*$/i;

/** Diagnósticos, enfermedades, parásitos — NO preguntar al paciente */
const EXCLUDE_DIAGNOSIS_RE =
  /^(?:amebiasis|amebiasis\s+intestinal|hepatitis|vih|htlv|dengue|vaccinia|leucemia|lupus|esclerosis|cáncer|cancer|tumor|adenoma|miomatosis|hiperplasia|esquizofrenia|paranoia|bipolaridad|pasteurella|bordetella|haemophilus|yersinia|clostridium|escherichia|streptococcus|chlamydia|klebsiella|vibrio|brucella|leptospira|morganella|entamoeba|fasciolopsis|enterobacter|oncogénico|oncogenico|enf\.|enfermedad|parasitar|amebiana|absceso\s+hepático|rinitis\s+alérgica|pb\s+|rastreo|protocolo|top\s+\d|actúa\s+como)/i;

const EXCLUDE_MICROORGANISM_RE =
  /\b(?:virus|bacteria|bacillus|coccus|coli|influenzae|pestis|perfringens|histolytica|cholerae|ameba|parásito|parasito)\b/i;

/** Abreviaturas médicas que no son síntomas */
const EXCLUDE_ABBREV_RE = /^enf\.?\s*(?:chron|cr[oó]n|trop|exant|parasit)/i;

/** Puntos anatómicos del manual mal parseados como síntoma (solo etiquetas sueltas) */
const EXCLUDE_SINGLE_ANATOMICAL_RE =
  /^(?:boca|labios|suprarrenales|tiroides|test[ií]culos|ovarios|sacro|[uú]vula|reservorio|paratiroides|suprarrenales)$/i;

/** Fragmentos anatómicos compuestos mal parseados */
const EXCLUDE_ANATOMICAL_RE =
  /^(?:aductor|bazo|pulm[oó]n|ri[nñ][oó]n|uretra|vagina|pleura|peritoneo|interil[ií]aco|mu[nñ][oó]n|timo\s*[–-]|pleura\s*\(|vago\s*\(|c[aá]psula\s+renal|uretrauuretra|vagina\s*\(|reservorio\s)/i;

/** Nomenclatura binomial (microorganismos) */
const BINOMIAL_NAME_RE = /^[A-Z][a-z]{2,}\s+[A-Z][a-z]{3,}(?:\s|\(|$)/;

/** Palabras cotidianas que SÍ se pueden preguntar directamente */
const PLAIN_EXPERIENCE_RE =
  /^(?:dolor|molestia|cansancio|fiebre|tos|diarrea|náusea|nausea|vómito|vomito|mareo|picazón|picazon|hinchazón|hinchazon|gases|ardor|fatiga|insomnio|ansiedad|depresión|depresion|estrés|estres|acné|acne|irritabilidad|enojo|tristeza|nervios|sangr)/i;

export function normalizeLexiconKey(label: string): string {
  return label
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\s+/g, " ");
}

export type PlainLanguageDecision =
  | { action: "ask"; question: string; source: "lexicon" | "everyday" }
  | { action: "exclude"; reason: string };

export function resolvePlainLanguage(
  labelUser: string,
  labelInternal?: string | null
): PlainLanguageDecision {
  const raw = labelUser.trim();
  if (!raw || raw.length < 2) {
    return { action: "exclude", reason: "etiqueta vacía" };
  }

  if (META_CATEGORY_RE.test(raw)) {
    return { action: "exclude", reason: "categoría del manual, no un síntoma" };
  }

  if (
    EXCLUDE_DIAGNOSIS_RE.test(raw) ||
    EXCLUDE_MICROORGANISM_RE.test(raw) ||
    EXCLUDE_ABBREV_RE.test(raw) ||
    EXCLUDE_ANATOMICAL_RE.test(raw) ||
    EXCLUDE_SINGLE_ANATOMICAL_RE.test(raw)
  ) {
    return {
      action: "exclude",
      reason: "enfermedad o término interno, no sintomatología",
    };
  }

  // Lexicon lookup (user + internal)
  for (const candidate of [raw, labelInternal ?? ""]) {
    if (!candidate) continue;
    const key = normalizeLexiconKey(candidate);
    const mapped =
      TECHNICAL_TO_PLAIN_QUESTION[key] ??
      TECHNICAL_TO_PLAIN_QUESTION[candidate.toLowerCase()];
    if (mapped) {
      return { action: "ask", question: mapped, source: "lexicon" };
    }
  }

  // Partial lexicon (longest match)
  const lower = raw.toLowerCase();
  let bestKey = "";
  let bestQ = "";
  for (const [key, question] of Object.entries(TECHNICAL_TO_PLAIN_QUESTION)) {
    if (key.length < 4) continue;
    if (lower.includes(key) && key.length > bestKey.length) {
      bestKey = key;
      bestQ = question;
    }
  }
  if (bestQ) {
    return { action: "ask", question: bestQ, source: "lexicon" };
  }

  // Plain Spanish symptom phrases from manual sintomatología bullets
  const everyday = resolveEverydayPhrase(raw);
  if (everyday) {
    return { action: "ask", question: everyday, source: "everyday" };
  }

  if (BINOMIAL_NAME_RE.test(raw) || /\(\d+\)\s*$/.test(raw)) {
    return { action: "exclude", reason: "nombre científico" };
  }

  if (looksTechnical(raw)) {
    return {
      action: "exclude",
      reason: "término médico sin traducción — queda solo en KB para terapeuta",
    };
  }

  // Sin traducción clara → NO preguntar (evita "acolia", "dispepsia" crudos)
  return {
    action: "exclude",
    reason: "no es una sensación describible en lenguaje sencillo",
  };
}

function resolveEverydayPhrase(raw: string): string | null {
  const lower = raw.toLowerCase();

  if (/^dolor\s+/i.test(raw)) {
    const rest = raw.replace(/^dolor\s+(?:de\s+)?/i, "").trim();
    if (
      !rest ||
      looksTechnical(rest) ||
      /^(mp|mt|retrocular|renoureteral|perianal)/i.test(rest)
    ) {
      return null;
    }
    const plain = plainBodyPart(rest);
    if (plain) return childQuestionShort(`te duele ${plain}`);
    return null;
  }

  if (!PLAIN_EXPERIENCE_RE.test(raw)) return null;

  const phrase = raw.charAt(0).toLowerCase() + raw.slice(1);
  const mapped = plainifyPhrase(phrase);
  if (
    mapped.startsWith("te ") ||
    mapped.startsWith("tu ") ||
    mapped.startsWith("haces ")
  ) {
    return childQuestionShort(mapped);
  }
  return childQuestion(mapped);
}

function plainBodyPart(part: string): string | null {
  const p = part.toLowerCase();
  const map: Record<string, string> = {
    cabeza: "la cabeza",
    pecho: "el pecho",
    estómago: "el estómago",
    estomago: "el estómago",
    panza: "la panza",
    cuello: "el cuello",
    espalda: "la espalda",
    rodilla: "la rodilla",
    rodillas: "las rodillas",
    garganta: "la garganta",
  };
  if (map[p]) return map[p];
  if (p.length <= 20 && !looksTechnical(p)) return p;
  return null;
}

function plainifyPhrase(phrase: string): string {
  return phrase
    .replace(/^dolor abdominal/i, "te duele la panza o el estómago")
    .replace(/^dolor de cabeza/i, "te duele la cabeza")
    .replace(/^distensión abdominal/i, "tu panza se hincha")
    .replace(/^distension abdominal/i, "tu panza se hincha");
}

function looksTechnical(label: string): boolean {
  return /(?:osis|itis|emia|uria|algia|rrhea|rrhoea|patía|patia|oma|megalia|penia|cito|hiper|hipo|síndrome|sindrome|disfunción|disfuncion|esteatosis|dislipidemia|trombocito|psia|pnea|rrhea|colest|litiasis|ectomía|ectomia|plasia|penia|rráfia|rrafia)/i.test(
    label
  );
}
