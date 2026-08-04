/** Detect urinary vs cardiac patient-facing questions for section routing. */

const URINARY_LABEL_RE =
  /disuria|hematuria|ivu|leucorrea|poliuria|nicturia|incontinencia urinaria|micci[oó]n|retenci[oó]n de orina|goteo terminal|coluria|dolor renoureteral|c[oó]lico nefr[ií]tico|ri[nñ][oó]n|vejiga|genitourin|infecci[oó]n urinaria|infecci[oó]n vaginal|verrugas genitales|zona p[eé]lvica|partes [ií]ntimas/i;

const URINARY_QUESTION_RE =
  /pip[ií]|haces pip|orina|vejiga|ri[nñ][oó]n|zona [ií]ntima|partes [ií]ntimas|ropa interior|genital|ard[eé] cuando haces pip|duele cuando haces pip|gotea.*pip|micci[oó]n/i;

const CARDIAC_LABEL_RE =
  /taquicardia|bradicardia|arritmia|miocard|infarto|coraz[oó]n|hipertensi[oó]n arterial|palpitaci/i;

const CARDIAC_QUESTION_RE =
  /coraz[oó]n|latido|late (?:muy )?(?:fuerte|raro|acelerado|lento|irregular)|pecho.*(?:aceler|late|fuerte)/i;

export function isUrinarySymptomLabel(label: string): boolean {
  return URINARY_LABEL_RE.test(label.trim());
}

export function isUrinaryPatientQuestion(
  internalLabel: string | undefined,
  questionText: string
): boolean {
  if (internalLabel && isUrinarySymptomLabel(internalLabel)) return true;
  return URINARY_QUESTION_RE.test(questionText);
}

export function isCardiacSymptomLabel(label: string): boolean {
  return CARDIAC_LABEL_RE.test(label.trim());
}

export function isCardiacPatientQuestion(
  internalLabel: string | undefined,
  questionText: string
): boolean {
  if (internalLabel && isCardiacSymptomLabel(internalLabel)) return true;
  return CARDIAC_QUESTION_RE.test(questionText);
}

/** Endocrine/metabolic — not urinary even if question mentions pipí */
export function isEndocrineSymptomLabel(label: string): boolean {
  return /hiperglicemia|hipotiroidismo|hipertiroidismo|obesidad|dislipidemia|diabetes/i.test(
    label.trim()
  );
}

const SLEEP_LABEL_RE = /insomnio|alteraciones del sue[nñ]o|somnolencia|sue[nñ]o/i;

const SLEEP_QUESTION_RE =
  /duermes mal|te cuesta dormir|despiertas mucho|mucho sue[nñ]o|dormirte|despiertas en la noche/i;

export function isSleepSymptomLabel(label: string): boolean {
  return SLEEP_LABEL_RE.test(label.trim());
}

export function isSleepPatientQuestion(
  internalLabel: string | undefined,
  questionText: string
): boolean {
  if (internalLabel && isSleepSymptomLabel(internalLabel)) return true;
  return SLEEP_QUESTION_RE.test(questionText);
}
