import { inferWellnessArea, normalizePdfText } from "./parse-utils";
import type { KnowledgeExtraction } from "./schemas";

const PAIR_SEPARATORS = /\s*(?:[-–—/|]|\s+y\s+)\s*/i;

const SKIP_LINE =
  /^(?:página|page|\d+\s*$|índice|contenido|prólogo|prologo|introducción|introduccion|bibliografía|bibliografia|anexo|apéndice|apendice|capítulo|capitulo)/i;

const SECTION_HEADER =
  /^(?:\d+[\.\)]\s*)?(?:[A-ZÁÉÍÓÚÑ0-9][A-ZÁÉÍÓÚÑ0-9\s,\-\/\(\)]{2,80}|[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\s+[a-záéíóúñ]+){0,6})$/;

const SYMPTOM_PREFIX =
  /^(?:síntomas?|manifestaciones?|signos?(?:\s+y\s+síntomas?)?|cuadro\s+clínico|cuadro\s+clinico)[:\s]+(.+)$/i;

const CLASSIFICATION =
  /^(?:par(?:es)?\s+)?(?:regulares?|reservorios?|disfuncionales?|especiales?|complejos?|temporales?|estructurales?)$/i;

const DURATION = /(\d{1,3})\s*(?:min(?:utos)?|m\.?)/i;

/** Rule-based extraction for Goiz-style biomagnetic manuals (no OpenAI). */
export function extractKnowledgeLocal(pdfText: string): KnowledgeExtraction {
  const text = normalizePdfText(pdfText);
  const sections = splitSections(text);

  const symptoms = new Map<string, { label_user: string; category: string | null }>();
  const patterns = new Map<string, KnowledgeExtraction["patterns"][number]>();

  for (const section of sections) {
    ingestSection(section, symptoms, patterns);
  }

  // Fallback: scan whole document for orphan pair lines
  if (patterns.size === 0) {
    scanOrphanPairs(text, symptoms, patterns);
  }

  return {
    symptoms: [...symptoms.values()].map((s) => ({
      label_user: s.label_user,
      label_internal: s.label_user,
      category: s.category,
      aliases: [],
    })),
    patterns: [...patterns.values()],
    extraction_notes:
      patterns.size > 0
        ? `Extracción local (sin IA): ${patterns.size} patrones, ${symptoms.size} síntomas. Revisar y completar en el panel admin.`
        : "Extracción local no encontró pares reconocibles. El PDF puede ser escaneado (sin texto) o usar un formato distinto; prueba otro manual o edición manual.",
  };
}

interface Section {
  title: string;
  body: string;
  classification: string | null;
}

function splitSections(text: string): Section[] {
  const lines = text.split("\n");
  const sections: Section[] = [];
  let current: Section | null = null;
  let currentClassification: string | null = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.length < 2) continue;
    if (SKIP_LINE.test(line)) continue;

    if (CLASSIFICATION.test(line)) {
      currentClassification = line.replace(/^par(?:es)?\s+/i, "");
      continue;
    }

    if (isSectionHeader(line) && !looksLikePairLine(line)) {
      if (current?.body.trim() || current?.title) {
        sections.push(current);
      }
      current = {
        title: cleanTitle(line),
        body: "",
        classification: currentClassification,
      };
      continue;
    }

    if (!current) {
      current = { title: "General", body: "", classification: currentClassification };
    }
    current.body += `${line}\n`;
  }

  if (current?.body.trim() || current?.title) {
    sections.push(current);
  }

  return sections.filter((s) => s.body.trim() || (s.title !== "General" && s.title));
}

function ingestSection(
  section: Section,
  symptoms: Map<string, { label_user: string; category: string | null }>,
  patterns: Map<string, KnowledgeExtraction["patterns"][number]>
): void {
  const title = section.title === "General" ? null : section.title;
  const lines = section.body
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  let pendingSymptoms: string[] = [];
  let pendingNotes: string[] = [];
  let activeTitle = title;

  const flushPattern = (
    pair?: {
      point_a: string;
      point_b: string;
      pair_code?: string | null;
      duration?: number | null;
    },
    overrideTitle?: string
  ) => {
    const ref = overrideTitle ?? activeTitle;
    if (!ref || !pair) return;

    const wellnessArea = inferWellnessArea(ref, pendingSymptoms.join(", "));
    const key = normalizeKey(ref);

    const linked = [...pendingSymptoms];
    for (const s of linked) addSymptom(symptoms, s, wellnessArea);

    const existing = patterns.get(key);
    if (existing) {
      existing.linked_symptoms.push(
        ...linked.filter((s) => !existing.linked_symptoms.includes(s))
      );
      const pairKey = `${pair.point_a}|${pair.point_b}`;
      const hasPair = existing.biomagnetic_pairs.some(
        (p) => `${p.point_a}|${p.point_b}` === pairKey
      );
      if (!hasPair) {
        existing.biomagnetic_pairs.push({
          pair_code: pair.pair_code ?? null,
          point_a: pair.point_a,
          point_b: pair.point_b,
          duration_minutes: pair.duration ?? null,
          observations: pendingNotes.length ? pendingNotes.join("\n") : null,
          therapist_recommendations: section.classification
            ? `Clasificación manual: ${section.classification}`
            : null,
        });
      }
      return;
    }

    patterns.set(key, {
      internal_reference: ref,
      wellness_area: wellnessArea,
      user_description: `Señales relacionadas con ${wellnessArea.toLowerCase()}. Revisión orientativa de hábitos de bienestar (referencia interna: ${ref}).`,
      priority_weight: 1,
      therapist_notes: pendingNotes.length
        ? pendingNotes.join("\n")
        : section.classification,
      linked_symptoms: linked,
      biomagnetic_pairs: [
        {
          pair_code: pair.pair_code ?? null,
          point_a: pair.point_a,
          point_b: pair.point_b,
          duration_minutes: pair.duration ?? null,
          observations: null,
          therapist_recommendations: section.classification
            ? `Clasificación: ${section.classification}`
            : null,
        },
      ],
      user_recommendations: [
        {
          type: "disclaimer",
          title: "Aviso orientativo",
          body: "Esta información proviene del manual importado y no constituye diagnóstico médico.",
          priority: 0,
        },
      ],
    });
  };

  for (const line of lines) {
    const symptomMatch = SYMPTOM_PREFIX.exec(line);
    if (symptomMatch) {
      pendingSymptoms.push(...splitSymptomList(symptomMatch[1]));
      continue;
    }

    const pair = parsePairLine(line);
    if (pair) {
      flushPattern(pair, activeTitle ?? undefined);
      continue;
    }

    if (isSectionHeader(line) && !looksLikePairLine(line)) {
      flushPattern(
        parsePairFromNearby(lines, lines.indexOf(line)),
        activeTitle ?? undefined
      );
      activeTitle = cleanTitle(line);
      pendingSymptoms = [];
      pendingNotes = [];
      continue;
    }

    if (looksLikeSymptomList(line)) {
      pendingSymptoms.push(...splitSymptomList(line));
      continue;
    }

    if (line.length > 15 && !/^\d+$/.test(line)) {
      pendingNotes.push(line);
    }
  }
}

function scanOrphanPairs(
  text: string,
  symptoms: Map<string, { label_user: string; category: string | null }>,
  patterns: Map<string, KnowledgeExtraction["patterns"][number]>
): void {
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    const pair = parsePairLine(trimmed);
    if (!pair) continue;

    const ref = `Par ${pair.point_a} — ${pair.point_b}`;
    const wellnessArea = inferWellnessArea(pair.point_a, pair.point_b);
    const key = normalizeKey(ref);

    if (patterns.has(key)) continue;

    patterns.set(key, {
      internal_reference: ref,
      wellness_area: wellnessArea,
      user_description: `Par biomagnético documentado: ${pair.point_a} / ${pair.point_b}.`,
      priority_weight: 1,
      therapist_notes: null,
      linked_symptoms: [],
      biomagnetic_pairs: [
        {
          pair_code: pair.pair_code ?? null,
          point_a: pair.point_a,
          point_b: pair.point_b,
          duration_minutes: pair.duration ?? null,
          observations: null,
          therapist_recommendations: null,
        },
      ],
      user_recommendations: [],
    });
  }
}

function parsePairFromNearby(
  lines: string[],
  index: number
): ReturnType<typeof parsePairLine> {
  for (let i = index; i < Math.min(index + 5, lines.length); i++) {
    const pair = parsePairLine(lines[i]);
    if (pair) return pair;
  }
  return null;
}

function parsePairLine(line: string): {
  point_a: string;
  point_b: string;
  pair_code: string | null;
  duration: number | null;
} | null {
  const cleaned = line
    .replace(/^(?:par(?:es)?(?:\s+biomagn[eé]tico[s]?)?[:\s]*)/i, "")
    .replace(/^(?:punto\s+a[:\s]*)/i, "")
    .trim();

  if (cleaned.length < 5 || cleaned.length > 140) return null;

  const codeMatch = /^(?:n[°º.]?\s*)?(\d{1,4})[\.\)\s\-–—]+(.+)$/i.exec(cleaned);
  const durationMatch = DURATION.exec(cleaned);

  let work = codeMatch ? codeMatch[2] : cleaned;
  const pairCode = codeMatch?.[1] ?? null;

  work = work.replace(DURATION, "").trim();

  const parts = work
    .split(PAIR_SEPARATORS)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length !== 2) return null;

  const [point_a, point_b] = parts;
  if (!isValidPoint(point_a) || !isValidPoint(point_b)) return null;

  return {
    point_a: capitalizePoint(point_a),
    point_b: capitalizePoint(point_b),
    pair_code: pairCode,
    duration: durationMatch ? Number(durationMatch[1]) : null,
  };
}

function isValidPoint(value: string): boolean {
  if (value.length < 2 || value.length > 70) return false;
  if (/^\d+$/.test(value)) return false;
  if (/^(?:y|o|de|la|el|en|con|por)$/i.test(value)) return false;
  if (/^https?:\/\//i.test(value)) return false;
  return /[a-záéíóúñA-ZÁÉÍÓÚÑ]/.test(value);
}

function looksLikePairLine(line: string): boolean {
  return parsePairLine(line) !== null;
}

function isSectionHeader(line: string): boolean {
  if (line.length > 90 || line.length < 3) return false;
  if (looksLikePairLine(line)) return false;
  if (SYMPTOM_PREFIX.test(line)) return false;
  if (CLASSIFICATION.test(line)) return false;
  if (/^\d+$/.test(line)) return false;
  return SECTION_HEADER.test(line);
}

function looksLikeSymptomList(line: string): boolean {
  if (line.length > 200) return false;
  if (SYMPTOM_PREFIX.test(line)) return false;
  if (looksLikePairLine(line)) return false;
  const parts = splitSymptomList(line);
  return parts.length >= 2 && parts.every((p) => p.length >= 3 && p.length <= 60);
}

function splitSymptomList(raw: string): string[] {
  return raw
    .split(/[,;•·]|\s+y\s+|\s+\/\s+/)
    .map((s) => s.replace(/^[\-\*\d\.\)\s]+/, "").trim())
    .filter((s) => s.length >= 3 && s.length <= 80 && !looksLikePairLine(s));
}

function addSymptom(
  map: Map<string, { label_user: string; category: string | null }>,
  label: string,
  category: string
): void {
  const key = normalizeKey(label);
  if (!map.has(key)) {
    map.set(key, { label_user: label.trim(), category });
  }
}

function cleanTitle(line: string): string {
  return line.replace(/^\d+[\.\)]\s*/, "").trim();
}

function capitalizePoint(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function normalizeKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}
