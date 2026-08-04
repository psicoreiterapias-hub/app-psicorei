/**
 * Short label for chip UI — derived from child-friendly question text.
 */
import { chipFromChildQuestion } from "./simple-question";

export function chipLabelFromQuestion(questionText: string): string {
  const fromChild = chipFromChildQuestion(questionText);
  if (fromChild && fromChild !== questionText) {
    return fromChild.replace(/\.$/, "");
  }

  let s = questionText.trim();
  s = s.replace(/^¿\s*/, "").replace(/\?\s*$/, "");

  const prefixes = [
    /^a veces te pasa que\s+/i,
    /^te ha pasado que\s+/i,
    /^ha notado que\s+/i,
    /^ha experimentado\s+/i,
    /^ha tenido\s+/i,
    /^siente\s+/i,
    /^tiene\s+/i,
    /^le han (?:dicho|indicado|mencionado) que\s+/i,
    /^se siente\s+/i,
    /^orina\s+/i,
  ];

  for (const re of prefixes) {
    s = s.replace(re, "");
  }

  if (s.length > 0) {
    s = s.charAt(0).toUpperCase() + s.slice(1);
  }

  s = s.replace(/\.$/, "");
  return s || questionText;
}

export function sectionSubtitle(slug: string): string | null {
  const map: Record<string, string> = {
    digestive: "marca lo que sientes en la panza",
    respiratory: "marca lo que notes al respirar",
    nervous: "marca lo que sientes en la cabeza o el cuerpo",
    endocrine: "marca lo que notes",
    urinary: "marca lo que notes al ir al baño",
    musculoskeletal: "marca lo que te duele al moverte",
    reproductive: "marca lo que notes",
    immune: "marca lo que notes",
    skin: "marca lo que notes en la piel",
    emotional: "marca cómo te sientes por dentro",
    sleep: "tu descanso",
    energy: "tu energía y descanso",
    stress: "tu día a día",
    general: "otras señales",
  };
  return map[slug] ?? "marca lo que sientas";
}

export function isEmotionalSection(slug: string): boolean {
  return slug === "emotional" || slug === "stress";
}
