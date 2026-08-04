/** Shared helpers for PDF text parsing (local extractor). */

const AREA_KEYWORDS: Record<string, string[]> = {
  "Equilibrio digestivo": [
    "estómago",
    "estomago",
    "intestin",
    "colon",
    "hígado",
    "higado",
    "digest",
    "gastri",
    "páncrea",
    "pancrea",
    "duodeno",
    "vesícula",
    "vesicula",
    "bilis",
  ],
  "Bienestar emocional": [
    "ansiedad",
    "estrés",
    "estres",
    "depres",
    "emocion",
    "nervio",
    "pánico",
    "panico",
    "insomnio",
    "miedo",
  ],
  "Equilibrio hormonal": [
    "tiroides",
    "suprarrenal",
    "ovario",
    "próstata",
    "prostata",
    "hormon",
    "hipófisis",
    "hipofisis",
    "pancreas endocrin",
  ],
  "Bienestar respiratorio": [
    "pulmón",
    "pulmon",
    "bronqu",
    "respirat",
    "sinus",
    "garganta",
    "faringe",
  ],
  "Equilibrio circulatorio": [
    "corazón",
    "corazon",
    "cardiac",
    "vascular",
    "arter",
    "vena",
    "circulat",
  ],
  "Bienestar musculoesquelético": [
    "columna",
    "lumbar",
    "cervical",
    "articul",
    "músculo",
    "musculo",
    "hueso",
    "rodilla",
    "hombro",
  ],
  "Equilibrio urinario": ["riñón", "rinon", "vejiga", "urin", "próstata", "prostata"],
  "Bienestar inmune": [
    "infecc",
    "virus",
    "bacter",
    "hongo",
    "parásit",
    "parasit",
    "inmun",
  ],
};

export function normalizePdfText(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\u00a0/g, " ")
    .replace(/(\p{L})-\s+(\p{L})/gu, "$1$2")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function inferWellnessArea(...hints: string[]): string {
  const blob = hints.join(" ").toLowerCase();
  for (const [area, keywords] of Object.entries(AREA_KEYWORDS)) {
    if (keywords.some((kw) => blob.includes(kw))) return area;
  }
  return "Bienestar integral";
}
