/** Friendly section titles — patient-facing only (KB unchanged). */

export interface PatientSectionMeta {
  title: string;
  subtitle: string;
  gateQuestion: string;
  sortOrder: number;
}

export const PATIENT_SECTION_META: Record<string, PatientSectionMeta> = {
  digestive: {
    title: "Digestión y estómago",
    subtitle: "Lo que sientes al comer o en la panza",
    gateQuestion: "¿Has tenido molestias digestivas recientemente?",
    sortOrder: 10,
  },
  respiratory: {
    title: "Respiración",
    subtitle: "Nariz, tos y aire",
    gateQuestion: "¿Has tenido molestias al respirar o con la nariz?",
    sortOrder: 20,
  },
  energy: {
    title: "Energía y descanso",
    subtitle: "Cansancio y sueño",
    gateQuestion: "¿Te has sentido muy cansado o has dormido mal?",
    sortOrder: 30,
  },
  nervous: {
    title: "Cabeza, memoria y nervios",
    subtitle: "Lo que notas en la cabeza o el cuerpo",
    gateQuestion: "¿Has notado cambios en la cabeza, memoria o equilibrio?",
    sortOrder: 40,
  },
  endocrine: {
    title: "Peso, energía y metabolismo",
    subtitle: "Cambios en peso, hambre o sed",
    gateQuestion: "¿Has notado cambios en tu peso, hambre o sed?",
    sortOrder: 50,
  },
  urinary: {
    title: "Pipí e intimidad",
    subtitle: "Al ir al baño o en la zona íntima",
    gateQuestion: "¿Has tenido molestias al hacer pipí o en la zona íntima?",
    sortOrder: 60,
  },
  musculoskeletal: {
    title: "Músculos y huesos",
    subtitle: "Dolores al moverte",
    gateQuestion: "¿Te duele alguna parte del cuerpo al moverte?",
    sortOrder: 70,
  },
  skin: {
    title: "Piel",
    subtitle: "Lo que ves o sientes en la piel",
    gateQuestion: "¿Has notado cambios en tu piel?",
    sortOrder: 80,
  },
  emotional: {
    title: "Estado emocional",
    subtitle: "Cómo te sientes por dentro",
    gateQuestion: "¿Te has sentido triste, nervioso o estresado?",
    sortOrder: 90,
  },
  immune: {
    title: "Defensas e infecciones",
    subtitle: "Cuando te enfermas seguido",
    gateQuestion: "¿Te enfermas o contagias con facilidad?",
    sortOrder: 100,
  },
  reproductive: {
    title: "Ciclo e intimidad",
    subtitle: "Partes íntimas y ciclo",
    gateQuestion: "¿Has notado cambios en tu ciclo o partes íntimas?",
    sortOrder: 110,
  },
  general: {
    title: "Otros síntomas",
    subtitle: "Algo más que quieras marcar",
    gateQuestion: "¿Hay algo más que te haya molestado?",
    sortOrder: 120,
  },
  sleep: {
    title: "Energía y descanso",
    subtitle: "Cansancio y sueño",
    gateQuestion: "¿Has dormido mal o te sientes muy cansado?",
    sortOrder: 30,
  },
  stress: {
    title: "Estado emocional",
    subtitle: "Tensión y ánimo",
    gateQuestion: "¿Te has sentido tenso o estresado?",
    sortOrder: 91,
  },
};

export function getPatientSectionMeta(slug: string): PatientSectionMeta {
  return (
    PATIENT_SECTION_META[slug] ?? {
      title: slug,
      subtitle: "Marca lo que reconozcas",
      gateQuestion: "¿Has notado algo de esto?",
      sortOrder: 500,
    }
  );
}

/** Patient-first section order (overrides DB sort_order at display time). */
export const PATIENT_SECTION_SLUG_ORDER = [
  "digestive",
  "respiratory",
  "energy",
  "sleep",
  "nervous",
  "endocrine",
  "urinary",
  "musculoskeletal",
  "skin",
  "emotional",
  "stress",
  "immune",
  "reproductive",
  "general",
] as const;
