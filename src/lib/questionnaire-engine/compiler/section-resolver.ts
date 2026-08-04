import { isEmotionalSymptomLabel } from "../plain-language/emotional-core";
import {
  isCardiacSymptomLabel,
  isEndocrineSymptomLabel,
  isUrinarySymptomLabel,
} from "../plain-language/section-classifiers";
import type { CategoryMappingRow, KbSectionRow } from "../schema/question-config";

const LABEL_SECTION_SLUG: { pattern: RegExp; slug: string }[] = [
  {
    pattern: /asociado a verrugas|^verrugas$/i,
    slug: "general",
  },
  {
    pattern:
      /artralgia|gonalgia|mialgia|lumbalgia|cervicalgia|coxalgia|dolor (?:de )?(?:rodilla|articul|muscular|lumbar|cervical|miembros)/i,
    slug: "musculoskeletal",
  },
  {
    pattern:
      /dolor abdominal|distensi[oó]n abdominal|diarrea|estre[nñ]imiento|n[aá]usea|v[oó]mito|dispepsia|acolia|meteorismo|pirosis|coluria|ictericia|dislipidemia|esteatosis|cuci|reflujo|regurgit/i,
    slug: "digestive",
  },
  {
    pattern: /tos|disnea|congesti[oó]n nasal|rinorrea|expectoraci[oó]n|bronco/i,
    slug: "respiratory",
  },
  {
    pattern:
      /cefalea|mareo|v[eé]rtigo|parestesias|temblor|confusi[oó]n mental|amnesia/i,
    slug: "nervous",
  },
  {
    pattern: /taquicardia|bradicardia|arritmia|miocard|infarto al miocardio|palpitaci/i,
    slug: "general",
  },
  {
    pattern:
      /disuria|hematuria|ivu|leucorrea|poliuria|nicturia|incontinencia urinaria|micci[oó]n dolorosa|retenci[oó]n de orina|goteo terminal|dolor renoureteral|c[oó]lico nefr[ií]tico|infecci[oó]n urinaria|infecci[oó]n vaginal|verrugas genitales/i,
    slug: "urinary",
  },
  {
    pattern: /hiperglicemia|hipotiroidismo|hipertiroidismo|obesidad|dislipidemia/i,
    slug: "endocrine",
  },
  {
    pattern:
      /ansiedad|miedo|tristeza|enojo|celos|abandono|amargura|depres|irritabilidad|agresividad|baja autoestima|alteraciones del estado|alteraciones en el estado|soledad|nervios|p[aá]nico|rencor|culpa|verg[uü]enza/i,
    slug: "emotional",
  },
  { pattern: /insomnio|alteraciones del sue[nñ]o|somnolencia/i, slug: "energy" },
  { pattern: /estr[eé]s|agobi|tenso/i, slug: "emotional" },
  {
    pattern: /astenia|fatiga|cansancio|adinamia|malestar general/i,
    slug: "energy",
  },
  {
    pattern: /hipertensi[oó]n arterial/i,
    slug: "general",
  },
];

export function resolveSectionForCategory(
  category: string | null,
  mappings: CategoryMappingRow[],
  sectionsById: Map<string, KbSectionRow>,
  fallbackSectionId: string
): KbSectionRow {
  const cat = (category ?? "").toLowerCase();
  const sorted = [...mappings].sort((a, b) => b.priority - a.priority);

  for (const m of sorted) {
    if (m.pattern === "*") continue;
    if (cat.includes(m.pattern.toLowerCase())) {
      const section = sectionsById.get(m.section_id);
      if (section) return section;
    }
  }

  const wildcard = sorted.find((m) => m.pattern === "*");
  if (wildcard) {
    const section = sectionsById.get(wildcard.section_id);
    if (section) return section;
  }

  const fallback = sectionsById.get(fallbackSectionId);
  if (!fallback) {
    throw new Error("Sección fallback no encontrada en KB");
  }
  return fallback;
}

function sectionBySlug(
  slug: string,
  sectionsById: Map<string, KbSectionRow>
): KbSectionRow | null {
  for (const section of sectionsById.values()) {
    if (section.slug === slug) return section;
  }
  return null;
}

/** Category + symptom label — label wins for obvious mismatches. */
export function resolveSectionForSymptom(
  label: string,
  category: string | null,
  mappings: CategoryMappingRow[],
  sectionsById: Map<string, KbSectionRow>,
  fallbackSectionId: string
): KbSectionRow {
  if (isEndocrineSymptomLabel(label)) {
    return (
      sectionBySlug("endocrine", sectionsById) ??
      resolveSectionForCategory(category, mappings, sectionsById, fallbackSectionId)
    );
  }

  for (const rule of LABEL_SECTION_SLUG) {
    if (rule.pattern.test(label)) {
      const section = sectionBySlug(rule.slug, sectionsById);
      if (section) return section;
    }
  }

  const fromCategory = resolveSectionForCategory(
    category,
    mappings,
    sectionsById,
    fallbackSectionId
  );

  if (fromCategory.slug === "emotional" && !isEmotionalSymptomLabel(label)) {
    if (isCardiacSymptomLabel(label)) {
      return sectionBySlug("general", sectionsById) ?? fromCategory;
    }
    if (isUrinarySymptomLabel(label)) {
      return sectionBySlug("urinary", sectionsById) ?? fromCategory;
    }
    const musculoskeletal = sectionBySlug("musculoskeletal", sectionsById);
    const general = sectionBySlug("general", sectionsById);
    return musculoskeletal ?? general ?? fromCategory;
  }

  if (fromCategory.slug === "urinary" && !isUrinarySymptomLabel(label)) {
    if (isCardiacSymptomLabel(label)) {
      return sectionBySlug("general", sectionsById) ?? fromCategory;
    }
  }

  if (fromCategory.slug === "sleep") {
    return sectionBySlug("energy", sectionsById) ?? fromCategory;
  }

  return fromCategory;
}

export function applyTemplate(template: string, symptomLabel: string): string {
  return template.replace(/\{symptom\}/gi, symptomLabel);
}
