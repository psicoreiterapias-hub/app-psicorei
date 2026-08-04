/**
 * Preguntas en lenguaje muy sencillo (≈ 8 años).
 * Solo describen sensaciones o cambios que cualquier persona puede notar.
 */

export function childQuestion(experience: string): string {
  const e = experience.trim().replace(/\.$/, "");
  return `¿A veces te pasa que ${e.charAt(0).toLowerCase()}${e.slice(1)}?`;
}

export function childQuestionShort(experience: string): string {
  const e = experience.trim().replace(/\.$/, "");
  // Direct yes/no style for very short symptoms
  if (/^(te duele|tienes|te sientes|te cuesta|te pica|te arde)/i.test(e)) {
    return `¿${e.charAt(0).toUpperCase()}${e.slice(1)}?`;
  }
  return childQuestion(e);
}

/** Chip label from child question */
export function chipFromChildQuestion(question: string): string {
  let s = question.trim();
  s = s.replace(/^¿\s*/, "").replace(/\?\s*$/, "");
  s = s.replace(/^a veces te pasa que\s+/i, "");
  s = s.replace(/^te ha pasado que\s+/i, "");
  if (s.length > 0) {
    s = s.charAt(0).toUpperCase() + s.slice(1);
  }
  return s;
}
