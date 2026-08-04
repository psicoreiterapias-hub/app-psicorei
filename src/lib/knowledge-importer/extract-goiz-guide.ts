import { inferWellnessArea, normalizePdfText } from "./parse-utils";
import type { KnowledgeExtraction } from "./schemas";

const GOIZ_MARKERS = [
  "GUÍA DE PARES BIOMAGNÉTICOS",
  "GOIZ TM INTELLECTUAL PROPERTY",
  "Guía de PB",
];

/** Detect David Goiz Martínez Level 1 pairs guide layout. */
export function isGoizPairsGuide(text: string): boolean {
  const head = text.slice(0, 5000).toUpperCase();
  return GOIZ_MARKERS.some((m) => head.includes(m.toUpperCase()));
}

const PAIR_NUM = /^\s*(\d{1,3})\.\s+(.+)$/; // allow leading space; skip index "26.Ojo"
const RELACION = /^Relaci[oó]n\s+(.+)$/i;
const FPR = /^[FPR]\s+[√✓]+$/;
const PAGE_FOOTER = /^Pg\.\s*\d+/;
const COPYRIGHT = /GOIZ TM INTELLECTUAL/i;

const SYMPTOM_SKIP =
  /^(?:Generales|ITS|Enf\.|Top\s+\d|Protocolo|Rastreo|Buscar|Manejo|Evitar|Seguir|En caso|Revisar|El imán|Pb\s|Actúa como|Disfunción|Psoriasis|Leucemia|Abortos|Tumores cerebrales)$/i;

const CATEGORY_MAP: Record<string, string> = {
  inmunol: "Equilibrio inmune",
  neurol: "Bienestar neurológico",
  dermatol: "Bienestar cutáneo",
  gastro: "Equilibrio digestivo",
  respirat: "Bienestar respiratorio",
  urol: "Equilibrio urinario",
  ginecol: "Equilibrio hormonal",
  endocrin: "Equilibrio hormonal",
  cardiol: "Equilibrio circulatorio",
  osteo: "Bienestar musculoesquelético",
  muscul: "Bienestar musculoesquelético",
  hematol: "Bienestar integral",
  hepat: "Equilibrio digestivo",
  psico: "Bienestar emocional",
  general: "Bienestar integral",
};

interface ParsedHeader {
  num: string;
  pointA: string;
  pointB: string;
  headerLines: number;
}

export function extractGoizPairsGuide(pdfText: string): KnowledgeExtraction {
  const text = normalizePdfText(pdfText);
  const rawLines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const lines = rawLines.filter((l) => !PAGE_FOOTER.test(l) && !COPYRIGHT.test(l));

  const contentLines = sliceMainPairContent(lines);

  const symptoms = new Map<string, { label_user: string; category: string | null }>();
  const patterns: KnowledgeExtraction["patterns"] = [];

  const blocks = splitPairBlocks(contentLines);

  for (const block of blocks) {
    const parsed = parseBlock(block);
    if (!parsed) continue;

    const { header, relacion, fpr, symptomLines, recommendationLines } = parsed;
    const wellnessArea = inferWellnessAreaFromRelacion(relacion, symptomLines);
    const linkedSymptoms = extractSymptomLabels(symptomLines, symptoms);

    patterns.push({
      internal_reference: `${relacion} — Par ${header.num}`,
      wellness_area: wellnessArea,
      user_description: buildUserDescription(relacion, linkedSymptoms),
      priority_weight: scoreFromFpr(fpr),
      therapist_notes: [
        `Par ${header.num}: ${header.pointA} (−) – ${header.pointB} (+)`,
        `Relación: ${relacion}`,
        fpr.length ? fpr.join(" | ") : null,
      ]
        .filter(Boolean)
        .join("\n"),
      linked_symptoms: linkedSymptoms,
      biomagnetic_pairs: [
        {
          pair_code: header.num,
          point_a: header.pointA,
          point_b: header.pointB,
          duration_minutes: 35,
          observations: buildPairObservations(header, symptomLines),
          therapist_recommendations:
            recommendationLines.slice(0, 12).join("\n") || null,
        },
      ],
      user_recommendations: buildUserRecommendations(recommendationLines, relacion),
    });
  }

  const deduped = dedupePatternsByNumber(patterns);
  const missingNums: number[] = [];
  const nums = new Set(deduped.map((p) => p.biomagnetic_pairs[0]?.pair_code));
  for (let n = 1; n <= 210; n++) {
    if (!nums.has(String(n))) missingNums.push(n);
  }

  return {
    symptoms: [...symptoms.values()].map((s) => ({
      label_user: s.label_user,
      label_internal: s.label_user,
      category: s.category,
      aliases: [],
    })),
    patterns: deduped,
    extraction_notes: `Guía Goiz Nivel 1 — extracción local v3: ${deduped.length}/210 pares. Relación = condición; síntomas por sección del manual; par = técnica biomagnética. Faltantes: ${missingNums.join(", ") || "ninguno"}. ${symptoms.size} síntomas. Revisar antes de publicar.`,
  };
}

function sliceMainPairContent(lines: string[]): string[] {
  const start = lines.findIndex(
    (l, i) =>
      /^\s*1\.\s+Timo\s*[–\-]\s*Recto/i.test(l) &&
      /^Relaci[oó]n\s+VIH\s*\(1\)/i.test(lines[i + 1]?.trim() ?? "")
  );

  const end = lines.findIndex((l) => /^Contraindicaciones Absolutas$/i.test(l.trim()));

  if (start < 0) return lines;
  return end > start ? lines.slice(start, end) : lines.slice(start);
}

function splitPairBlocks(lines: string[]): string[][] {
  const blocks: string[][] = [];
  let current: string[] = [];

  for (const line of lines) {
    if (PAIR_NUM.test(line.trim())) {
      if (current.length > 0) blocks.push(current);
      current = [line.trim()];
    } else if (current.length > 0) {
      current.push(line);
    }
  }
  if (current.length > 0) blocks.push(current);
  return blocks;
}

function parseBlock(block: string[]): {
  header: ParsedHeader;
  relacion: string;
  fpr: string[];
  symptomLines: string[];
  recommendationLines: string[];
} | null {
  if (block.length === 0) return null;

  const header = parsePairHeader(block);
  if (!header) return null;

  const body = block.slice(header.headerLines);
  const relacionLine = body.find((l) => RELACION.test(l));
  if (!relacionLine) return null;

  const relacion = RELACION.exec(relacionLine)?.[1]?.trim() ?? "";
  if (!relacion) return null;

  // Real pair entries include Relación + at least F mark
  if (!body.some((l) => FPR.test(l) || /^F\s+[√✓]/i.test(l))) return null;

  const isReservorio = /reservorio/i.test(relacion);
  const hasSymSection = body.some((l) => /^Sintomatolog[ií]a/i.test(l.trim()));
  if (!hasSymSection && !isReservorio) return null;

  const fpr = body.filter((l) => FPR.test(l) || /^F\s+[√✓]/i.test(l));

  const symIdx = body.findIndex((l) => /^Sintomatolog[ií]a/i.test(l.trim()));
  const recIdx = body.findIndex((l) => /^Recomendaciones$/i.test(l));

  let symptomLines: string[] = [];
  let recommendationLines: string[] = [];

  if (symIdx >= 0) {
    const end = recIdx >= 0 ? recIdx : body.length;
    symptomLines = normalizeSymptomSection(body.slice(symIdx + 1, end));
  } else if (isReservorio) {
    symptomLines = body.filter(
      (l) =>
        !RELACION.test(l) &&
        !FPR.test(l) &&
        !/^F\s+[√✓]/i.test(l) &&
        !/^Rastreo/i.test(l) &&
        l.length > 3 &&
        !PAIR_NUM.test(l.trim())
    );
  }

  if (recIdx >= 0) {
    recommendationLines = body
      .slice(recIdx + 1)
      .filter((l) => !PAIR_NUM.test(l) && !/^Generales$/i.test(l) && l.length > 3)
      .filter((l) => !SYMPTOM_SKIP.test(l) && !FPR.test(l));
  }

  return { header, relacion, fpr, symptomLines, recommendationLines };
}

function parsePairHeader(block: string[]): ParsedHeader | null {
  const first = block[0].trim();
  const numMatch = PAIR_NUM.exec(first);
  if (!numMatch) return null;

  const num = numMatch[1];
  const rest = numMatch[2].trim();

  // Full header on one line: "32. Uretra – Uretra"
  const inline = /^(.+?)\s*[-–—−]\s*(.+)$/.exec(rest);
  if (inline && isValidPoint(inline[1]) && isValidPoint(inline[2])) {
    return {
      num,
      pointA: cleanPoint(inline[1]),
      pointB: cleanPoint(inline[2]),
      headerLines: 1,
    };
  }

  // Line 1 ends with dash: "31. Manubrio (D)–" + line 2 = point B
  if (/[–\-]\s*$/.test(rest) && block[1] && !RELACION.test(block[1])) {
    const pointA = cleanPoint(rest.replace(/[–\-]\s*$/, ""));
    const pointB = cleanPoint(block[1]);
    if (isValidPoint(pointA) && isValidPoint(pointB)) {
      return { num, pointA, pointB, headerLines: 2 };
    }
  }

  // Two lines without dash: "135. Tensión (D)" + "Tensión (I)"
  if (block[1] && !RELACION.test(block[1]) && !FPR.test(block[1])) {
    const pointA = cleanPoint(rest);
    const pointB = cleanPoint(block[1]);
    if (
      isValidPoint(pointA) &&
      isValidPoint(pointB) &&
      !/^Sintomatolog/i.test(pointB)
    ) {
      return { num, pointA, pointB, headerLines: 2 };
    }
  }

  // Three-line header: rare splits
  if (block[2] && /[–\-]/.test(rest) && !isValidPoint(rest)) {
    const combined = `${rest} ${block[1]}`;
    const merged = /^(.+?)\s*[–\-]\s*(.+)$/.exec(combined);
    if (merged && isValidPoint(merged[1]) && isValidPoint(merged[2])) {
      return {
        num,
        pointA: cleanPoint(merged[1]),
        pointB: cleanPoint(merged[2]),
        headerLines: 3,
      };
    }
  }

  return null;
}

/** @internal test helper */
export function debugParsePairHeader(block: string[]): ParsedHeader | null {
  return parsePairHeader(block);
}

function normalizeSymptomSection(lines: string[]): string[] {
  const merged: string[] = [];

  for (const raw of lines) {
    const line = raw.trim();
    if (!line || SYMPTOM_SKIP.test(line) || FPR.test(line)) continue;

    // Continuation of previous line (PDF hyphenation or line break)
    if (merged.length > 0 && /^[a-záéíóúñ(]/.test(line) && line.length < 80) {
      const prev = merged[merged.length - 1];
      merged[merged.length - 1] = prev.endsWith("-")
        ? prev.slice(0, -1) + line
        : `${prev} ${line}`;
      continue;
    }

    merged.push(line);
  }

  return merged;
}

function dedupePatternsByNumber(
  patterns: KnowledgeExtraction["patterns"]
): KnowledgeExtraction["patterns"] {
  const byNum = new Map<string, KnowledgeExtraction["patterns"][number]>();

  for (const p of patterns) {
    const num = p.biomagnetic_pairs[0]?.pair_code ?? "";
    const existing = byNum.get(num);
    if (!existing || scorePattern(p) > scorePattern(existing)) {
      byNum.set(num, p);
    }
  }

  return [...byNum.values()].sort(
    (a, b) =>
      Number(a.biomagnetic_pairs[0]?.pair_code ?? 0) -
      Number(b.biomagnetic_pairs[0]?.pair_code ?? 0)
  );
}

function scorePattern(p: KnowledgeExtraction["patterns"][number]): number {
  return (
    p.linked_symptoms.length * 3 +
    (p.therapist_notes?.length ?? 0) / 50 +
    (p.biomagnetic_pairs[0]?.therapist_recommendations?.length ?? 0) / 50 +
    (p.biomagnetic_pairs[0]?.observations?.length ?? 0) / 100
  );
}

function cleanPoint(raw: string): string {
  return raw
    .replace(/\s+/g, " ")
    .replace(/[–\-]\s*$/, "")
    .replace(/\.$/, "")
    .trim();
}

function isValidPoint(value: string): boolean {
  const v = value.trim();
  if (v.length < 2 || v.length > 90) return false;
  if (/^\d+$/.test(v)) return false;
  if (/^(?:y|de|la|el|en|con|por)$/i.test(v)) return false;
  return /\p{L}/u.test(v);
}

function inferWellnessAreaFromRelacion(
  relacion: string,
  symptomLines: string[]
): string {
  const blob = [relacion, ...symptomLines].join(" ").toLowerCase();

  if (
    /gastrointestin|hepat|hígado|higado|colon|estómago|estomago|intestin|páncrea|pancrea/i.test(
      blob
    )
  ) {
    return "Equilibrio digestivo";
  }
  if (/respirat|pulmón|pulmon|bronqu|tos|sinus|garganta/i.test(blob)) {
    return "Bienestar respiratorio";
  }
  if (/dermatol|exantema|piel|prurito|acné|acne/i.test(blob)) {
    return "Bienestar cutáneo";
  }
  if (/neurol|cefalea|mareo|convuls|parálisis|paralisis/i.test(blob)) {
    return "Bienestar neurológico";
  }
  if (/ginecol|ovario|uter|menstru|embarazo|próstata|prostata/i.test(blob)) {
    return "Equilibrio hormonal";
  }
  if (/urin|riñón|rinon|vejiga|ivu/i.test(blob)) {
    return "Equilibrio urinario";
  }
  if (/cardio|corazón|corazon|hipertens|trombo|circulat/i.test(blob)) {
    return "Equilibrio circulatorio";
  }
  if (/muscul|articul|columna|lumbar|rodilla|hombro/i.test(blob)) {
    return "Bienestar musculoesquelético";
  }
  if (/emocion|ansiedad|depres|estrés|estres|psico/i.test(blob)) {
    return "Bienestar emocional";
  }
  if (/virus|bacter|vih|htlv|infecc|inmun|parasit|hong/i.test(blob)) {
    return "Bienestar inmune";
  }

  for (const [key, area] of Object.entries(CATEGORY_MAP)) {
    if (blob.includes(key)) return area;
  }
  return inferWellnessArea(relacion, blob);
}

/** Map manual section headers to symptom category labels. */
function symptomSectionCategory(header: string): string | null {
  const m = /^S[ií]ntomas?\s+([A-Za-zÁÉÍÓÚáéíóúñ\s]+)$/i.exec(header);
  if (!m?.[1]) return null;
  return `Síntomas ${m[1].trim().toLowerCase()}`;
}

function extractSymptomLabels(
  lines: string[],
  symptoms: Map<string, { label_user: string; category: string | null }>
): string[] {
  const linked: string[] = [];
  let currentSection: string | null = null;

  for (const line of lines) {
    const section = symptomSectionCategory(line);
    if (section) {
      currentSection = section;
      continue;
    }

    const sectionCategory = currentSection ?? "Síntomas generales";

    if (/^Asintom[aá]tico\s*\(\d+\s*%\)$/i.test(line)) {
      addSymptom(linked, symptoms, "Asintomático", sectionCategory);
      continue;
    }

    const parenContent = extractParentheticalSymptoms(line);
    if (parenContent) {
      const cat = /^([A-Za-zÁÉÍÓÚáéíóúñ]+(?:ógico|ológico))/.exec(line)?.[1]
        ? `Síntomas ${/^([A-Za-zÁÉÍÓÚáéíóúñ]+(?:ógico|ológico))/.exec(line)![1].toLowerCase()}`
        : sectionCategory;
      for (const part of parenContent) {
        addSymptom(linked, symptoms, part, cat);
      }
      continue;
    }

    const bullet = /^\s*[-•]\s+(.+)$/.exec(line);
    if (bullet) {
      addSymptom(linked, symptoms, bullet[1].trim(), sectionCategory);
      continue;
    }

    if (SYMPTOM_SKIP.test(line)) continue;
    if (/virus|bacteria|pb más|streptococcus|escherichia/i.test(line)) continue;

    if (line.includes(",")) {
      for (const part of splitSymptomParts(line)) {
        addSymptom(linked, symptoms, part, sectionCategory);
      }
      continue;
    }

    if (line.length >= 4 && line.length <= 120) {
      addSymptom(linked, symptoms, line, sectionCategory);
    }
  }

  return linked;
}

/** "Síntomas X (...)", "Inmunológico (...)", "Dermatológico (...)" */
function extractParentheticalSymptoms(line: string): string[] | null {
  const match =
    /^(?:S[ií]ntomas?\s+[A-Za-zÁÉÍÓÚáéíóúñ\s]+?|[A-Za-zÁÉÍÓÚáéíóúñ]+(?:ógico|ológico|ales|icos))\s*\((.+)\)\s*$/i.exec(
      line
    );
  if (!match?.[1]) return null;

  const inner = match[1].trim();
  return splitSymptomParts(inner).flatMap((part) =>
    part.includes(".") && part.length > 60
      ? splitSymptomParts(part.replace(/\.\s+/g, "; "))
      : [part]
  );
}

function splitSymptomParts(raw: string): string[] {
  return raw
    .split(/[,;]|\s+y\s+|\.\s+(?=[A-ZÁÉÍÓÚ])/)
    .map((s) =>
      s
        .replace(/^[-•\s]+/, "")
        .replace(/\.$/, "")
        .trim()
    )
    .filter((s) => s.length >= 3 && s.length <= 120);
}

function addSymptom(
  linked: string[],
  map: Map<string, { label_user: string; category: string | null }>,
  label: string,
  category: string
): void {
  let clean = label.replace(/\.$/, "").trim();
  if (clean.length < 3 || clean.length > 90) return;
  if (/^[a-záéíóúñ]{1,2}$/.test(clean)) return;
  if (/^\d+$/.test(clean)) return;

  clean = clean.charAt(0).toUpperCase() + clean.slice(1);
  const key = clean.toLowerCase();
  if (!map.has(key)) map.set(key, { label_user: clean, category });
  if (!linked.includes(clean)) linked.push(clean);
}

function buildPairObservations(header: ParsedHeader, symptomLines: string[]): string {
  const placement = `Imán negativo (−): ${header.pointA} | Imán positivo (+): ${header.pointB}`;
  const symPreview = symptomLines
    .filter((l) => !/^S[ií]ntomas?\s+/i.test(l))
    .slice(0, 4)
    .join("; ");
  return symPreview ? `${placement}\n${symPreview}` : placement;
}

function buildUserDescription(relacion: string, symptoms: string[]): string {
  const sample = symptoms.slice(0, 4).join(", ");
  return sample
    ? `Relación orientativa con ${relacion} (manual Goiz). Señales asociadas: ${sample}.`
    : `Relación orientativa con ${relacion} según manual Goiz Nivel 1.`;
}

function buildUserRecommendations(
  lines: string[],
  relacion: string
): KnowledgeExtraction["patterns"][number]["user_recommendations"] {
  const recs: KnowledgeExtraction["patterns"][number]["user_recommendations"] = [
    {
      type: "disclaimer",
      title: "Orientación de bienestar",
      body: "Información extraída del manual Goiz. No constituye diagnóstico médico.",
      priority: 0,
    },
  ];

  for (const line of lines.slice(0, 8)) {
    if (
      /evitar|consumo|dieta|alimentaci|dormir|lavarse|ejercicio|caminar|calmado|estrés|cuidado/i.test(
        line
      )
    ) {
      recs.push({
        type: /dieta|consumo|comida|alimentaci/i.test(line) ? "nutrition" : "habit",
        title: relacion,
        body: line,
        priority: 1,
      });
    }
  }

  return recs;
}

function scoreFromFpr(fpr: string[]): number {
  const f = fpr.find((l) => l.startsWith("F"));
  if (!f) return 1;
  const marks = (f.match(/[√✓]/g) ?? []).length;
  return Math.min(10, Math.max(1, marks * 3));
}
