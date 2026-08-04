/**
 * Preguntas núcleo de estado emocional — lenguaje infantil.
 * El manual Goiz Nivel 1 barely lists these; they are always included in the wizard.
 */
import { childQuestion } from "./simple-question";

export interface EmotionalCoreItem {
  slug: string;
  label: string;
  question: string;
  category: string;
}

export const EMOTIONAL_CORE_SYMPTOMS: EmotionalCoreItem[] = [
  {
    slug: "ansiedad",
    label: "Ansiedad",
    question: childQuestion("te sientes nervioso o preocupado con frecuencia"),
    category: "Síntomas emocionales",
  },
  {
    slug: "miedo",
    label: "Miedo",
    question: childQuestion("sientes miedo o temor sin una razón clara"),
    category: "Síntomas emocionales",
  },
  {
    slug: "estres",
    label: "Estrés",
    question: childQuestion("te sientes tenso, agobiado o estresado"),
    category: "Síntomas emocionales",
  },
  {
    slug: "enojo",
    label: "Enojo",
    question: childQuestion("te enojas o explotas con facilidad"),
    category: "Síntomas emocionales",
  },
  {
    slug: "irritabilidad",
    label: "Irritabilidad",
    question: childQuestion("te irritas o molestas por cosas pequeñas"),
    category: "Síntomas emocionales",
  },
  {
    slug: "tristeza",
    label: "Tristeza",
    question: childQuestion("te sientes triste o con ganas de llorar"),
    category: "Síntomas emocionales",
  },
  {
    slug: "amargura",
    label: "Amargura",
    question: childQuestion("sientes amargura o resentimiento hacia alguien o algo"),
    category: "Síntomas emocionales",
  },
  {
    slug: "celos",
    label: "Celos",
    question: childQuestion("sientes celos o inseguridad con alguien"),
    category: "Síntomas emocionales",
  },
  {
    slug: "abandono",
    label: "Abandono",
    question: childQuestion("sientes que te dejaron solo o que nadie está contigo"),
    category: "Síntomas emocionales",
  },
  {
    slug: "depresion",
    label: "Depresión",
    question: childQuestion("te sientes sin ganas de hacer nada o muy triste"),
    category: "Síntomas emocionales",
  },
  {
    slug: "baja-autoestima",
    label: "Baja autoestima",
    question: childQuestion("te sientes mal contigo mismo o poco valioso"),
    category: "Síntomas emocionales",
  },
  {
    slug: "soledad",
    label: "Soledad",
    question: childQuestion("te sientes solo aunque haya gente cerca"),
    category: "Síntomas emocionales",
  },
];

const EMOTIONAL_LABEL_RE =
  /ansiedad|miedo|tristeza|enojo|celos|abandono|amargura|depres|irritabilidad|agresividad|baja autoestima|alteraciones del estado|alteraciones en el estado|soledad|nervios|preocup|p[aá]nico|rencor|culpa|verg[uü]enza|emocional/i;

const PHYSICAL_LABEL_RE =
  /^(?:artralgia|gonalgia|mialgia|lumbalgia|cervicalgia|coxalgia|odontalgia|cefalea|diarrea|tos|fiebre|n[aá]usea|v[oó]mito|coluria|ictericia|dispepsia|acolia|meteorismo|estre[nñ]imiento|disnea|disuria|ivu|leucorrea|hematuria|acn[eé]|psoriasis|obesidad|poliuria|parestesias|dislipidemia|esteatosis)/i;

export function isEmotionalSymptomLabel(label: string): boolean {
  const text = label.trim();
  if (!text) return false;
  if (PHYSICAL_LABEL_RE.test(text)) return false;
  return EMOTIONAL_LABEL_RE.test(text);
}

export function isEmotionalQuestionText(question: string): boolean {
  return /nervioso|preocupad|miedo|temor|triste|enoj|irrit|celos|abandon|amarg|estres|agobi|solo|valioso|llorar|resentimiento|insegur/i.test(
    question
  );
}

export function isEmotionalPatientQuestion(
  internalLabel: string | undefined,
  questionText: string
): boolean {
  if (internalLabel && isEmotionalSymptomLabel(internalLabel)) return true;
  return isEmotionalQuestionText(questionText);
}
