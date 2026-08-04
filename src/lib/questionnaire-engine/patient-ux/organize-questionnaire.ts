import {
  dedupeRuntimeQuestions,
  normalizeQuestionKey,
} from "../plain-language/dedupe-questions";
import type { RuntimeQuestion, RuntimeSection } from "../runtime/build-questionnaire";
import {
  isDiagnosisBasedQuestion,
  matchQuestionToGroup,
  MEMORY_MERGE_RE,
  questionSortKey,
  SECTION_GROUPS,
  UNIFIED_MEMORY_QUESTION,
} from "./question-catalog";
import { getPatientSectionMeta, PATIENT_SECTION_SLUG_ORDER } from "./section-labels";

export interface PatientQuestionGroup {
  id: string;
  label: string;
  questions: RuntimeQuestion[];
}

export type PatientSection = RuntimeSection & {
  patientTitle: string;
  patientSubtitle: string;
  gateQuestion: string;
  groups: PatientQuestionGroup[];
  /** Flat sorted list for backward compatibility */
  questions: RuntimeQuestion[];
};

function getInternalLabel(q: RuntimeQuestion): string {
  return (q.config as { internal_label?: string }).internal_label ?? "";
}

function filterPatientQuestions(questions: RuntimeQuestion[]): RuntimeQuestion[] {
  return questions.filter(
    (q) => !isDiagnosisBasedQuestion(q.question_text, getInternalLabel(q))
  );
}

function mergeMemoryQuestions(questions: RuntimeQuestion[]): RuntimeQuestion[] {
  const memory: RuntimeQuestion[] = [];
  const rest: RuntimeQuestion[] = [];

  for (const q of questions) {
    const internal = getInternalLabel(q);
    if (MEMORY_MERGE_RE.test(q.question_text) || MEMORY_MERGE_RE.test(internal)) {
      memory.push(q);
    } else {
      rest.push(q);
    }
  }

  if (memory.length <= 1) return questions;

  const merged = dedupeRuntimeQuestions(memory)[0];
  const unified: RuntimeQuestion = {
    ...merged,
    question_text: UNIFIED_MEMORY_QUESTION,
    config: {
      ...merged.config,
      patient_display_override: UNIFIED_MEMORY_QUESTION,
      merged_from_memory: true,
    },
  };

  return [unified, ...rest];
}

function buildGroups(
  slug: string,
  questions: RuntimeQuestion[]
): PatientQuestionGroup[] {
  const groupDefs = SECTION_GROUPS[slug] ?? [];
  const sorted = [...questions].sort(
    (a, b) =>
      questionSortKey(a.question_text, groupDefs) -
      questionSortKey(b.question_text, groupDefs)
  );

  const byGroupId = new Map<string, PatientQuestionGroup>();
  const otros: RuntimeQuestion[] = [];

  for (const q of sorted) {
    const matched = matchQuestionToGroup(q.question_text, groupDefs);
    if (!matched) {
      otros.push(q);
      continue;
    }
    const existing = byGroupId.get(matched.id) ?? {
      id: matched.id,
      label: matched.label,
      questions: [],
    };
    existing.questions.push(q);
    byGroupId.set(matched.id, existing);
  }

  const ordered: PatientQuestionGroup[] = [];
  for (const def of groupDefs) {
    const g = byGroupId.get(def.id);
    if (g && g.questions.length > 0) ordered.push(g);
  }

  if (otros.length > 0) {
    ordered.push({ id: "other", label: "Otros", questions: otros });
  }

  return ordered;
}

function organizeSection(section: RuntimeSection): PatientSection | null {
  let questions = filterPatientQuestions(section.questions);

  if (section.slug === "nervous") {
    questions = mergeMemoryQuestions(questions);
  }

  if (questions.length === 0) return null;

  const meta = getPatientSectionMeta(section.slug);
  const groups =
    SECTION_GROUPS[section.slug]?.length > 0
      ? buildGroups(section.slug, questions)
      : [{ id: "all", label: "", questions }];

  const flat = groups.flatMap((g) => g.questions);

  return {
    ...section,
    patientTitle: meta.title,
    patientSubtitle: meta.subtitle,
    gateQuestion: meta.gateQuestion,
    groups,
    questions: flat,
  };
}

/** Merge stress section into emotional for patient flow. */
function mergeStressIntoEmotional(sections: PatientSection[]): PatientSection[] {
  const stress = sections.find((s) => s.slug === "stress");
  let result = sections.filter((s) => s.slug !== "stress");
  if (!stress) return result;

  const emotionalIdx = result.findIndex((s) => s.slug === "emotional");
  if (emotionalIdx >= 0) {
    const emotional = result[emotionalIdx];
    const mergedQuestions = dedupeRuntimeQuestions([
      ...emotional.questions,
      ...stress.questions,
    ]);
    const mergedSection: PatientSection = {
      ...emotional,
      questions: mergedQuestions,
      groups: [{ id: "all", label: "", questions: mergedQuestions }],
    };
    result = result.map((s, i) => (i === emotionalIdx ? mergedSection : s));
  } else {
    result.push({
      ...stress,
      slug: "emotional",
      patientTitle: getPatientSectionMeta("emotional").title,
      patientSubtitle: getPatientSectionMeta("emotional").subtitle,
      gateQuestion: getPatientSectionMeta("emotional").gateQuestion,
    });
  }

  return result;
}

/** Merge sleep section into energy for patient flow. */
function mergeSleepIntoEnergy(sections: PatientSection[]): PatientSection[] {
  const sleep = sections.find((s) => s.slug === "sleep");
  let result = sections.filter((s) => s.slug !== "sleep");

  if (!sleep) return result;

  const energyIdx = result.findIndex((s) => s.slug === "energy");
  if (energyIdx >= 0) {
    const energy = result[energyIdx];
    const mergedQuestions = dedupeRuntimeQuestions([
      ...energy.questions,
      ...sleep.questions,
    ]);
    const mergedSection: PatientSection = {
      ...energy,
      patientTitle: "Energía y descanso",
      patientSubtitle: "Cansancio y sueño",
      questions: mergedQuestions,
      groups: buildGroups("energy", mergedQuestions),
    };
    result = result.map((s, i) => (i === energyIdx ? mergedSection : s));
  } else {
    result.push({
      ...sleep,
      slug: "energy",
      patientTitle: "Energía y descanso",
      groups: buildGroups("energy", sleep.questions),
    });
  }

  return result;
}

export function organizeQuestionnaireForPatient(
  sections: RuntimeSection[]
): PatientSection[] {
  const organized = sections
    .map(organizeSection)
    .filter((s): s is PatientSection => s !== null);

  const merged = mergeStressIntoEmotional(mergeSleepIntoEnergy(organized));

  return merged.sort((a, b) => {
    const ai = PATIENT_SECTION_SLUG_ORDER.indexOf(
      a.slug as (typeof PATIENT_SECTION_SLUG_ORDER)[number]
    );
    const bi = PATIENT_SECTION_SLUG_ORDER.indexOf(
      b.slug as (typeof PATIENT_SECTION_SLUG_ORDER)[number]
    );
    return (ai < 0 ? 999 : ai) - (bi < 0 ? 999 : bi);
  });
}

export function getGateStorageKey(evaluationId: string, sectionSlug: string): string {
  return `eval-gate-${evaluationId}-${sectionSlug}`;
}
