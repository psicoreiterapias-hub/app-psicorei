"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { BIOMagnetic_EVAL_ROUTES } from "@/config/routes";
import { Text, WizardFooter, WizardProgress } from "@/design-system";

import type {
  ActiveQuestionnaire,
  PatientSection,
  QuestionResponseValue,
  RuntimeQuestion,
} from "@/lib/questionnaire-engine";
import { getGateStorageKey } from "@/lib/questionnaire-engine/patient-ux/organize-questionnaire";
import {
  getMergedQuestionIds,
  getMergedSymptomIds,
} from "@/lib/questionnaire-engine/plain-language/dedupe-questions";

import { CategoryGate } from "./category-gate";
import { GroupedSymptomGrid } from "./grouped-symptom-grid";
import { QuestionInput } from "./question-input";

interface EvaluationDetail {
  evaluation: { id: string; status: string };
  responses: { question_id: string; value: QuestionResponseValue }[];
  questionnaire: ActiveQuestionnaire | null;
}

function isSelected(value: QuestionResponseValue | undefined): boolean {
  return value?.primary?.value === true;
}

function loadGateState(evaluationId: string, slug: string): boolean | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(getGateStorageKey(evaluationId, slug));
    if (raw === "true") return true;
    if (raw === "false") return false;
  } catch {
    /* ignore */
  }
  return null;
}

function saveGateState(evaluationId: string, slug: string, value: boolean): void {
  try {
    sessionStorage.setItem(getGateStorageKey(evaluationId, slug), String(value));
  } catch {
    /* ignore */
  }
}

export function EvaluationWizard({ evaluationId }: { evaluationId: string }) {
  const router = useRouter();
  const t = useTranslations("evaluation.wizard");
  const [data, setData] = useState<EvaluationDetail | null>(null);
  const [step, setStep] = useState(0);
  const [responses, setResponses] = useState<Record<string, QuestionResponseValue>>({});
  const [sectionGates, setSectionGates] = useState<Record<string, boolean | null>>({});
  const [saving, setSaving] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [message, setMessage] = useState("");
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingSave = useRef<
    { question_id: string; symptom_id: string; value: QuestionResponseValue }[]
  >([]);

  const load = useCallback(async () => {
    const res = await fetch(`/api/evaluations/${evaluationId}`);
    const json = await res.json();
    if (!res.ok) {
      setMessage(json.error ?? "Error al cargar");
      return;
    }
    setData(json.data);
    const map: Record<string, QuestionResponseValue> = {};
    for (const r of json.data.responses ?? []) {
      map[r.question_id] = r.value as QuestionResponseValue;
    }
    setResponses(map);
  }, [evaluationId]);

  useEffect(() => {
    load();
  }, [load]);

  const questionnaire = data?.questionnaire;
  const sections = questionnaire?.sections ?? [];
  const currentSection = sections[step];

  useEffect(() => {
    if (!currentSection) return;
    setSectionGates((prev) => {
      if (prev[currentSection.slug] !== undefined) return prev;

      const stored = loadGateState(evaluationId, currentSection.slug);
      if (stored !== null) {
        return { ...prev, [currentSection.slug]: stored };
      }

      const hasSelections = currentSection.questions.some((q) =>
        getMergedQuestionIds(q).some((id) => isSelected(responses[id]))
      );
      if (hasSelections) {
        return { ...prev, [currentSection.slug]: true };
      }

      return { ...prev, [currentSection.slug]: null };
    });
  }, [currentSection, evaluationId, responses]);

  const currentGate =
    currentSection != null ? (sectionGates[currentSection.slug] ?? null) : null;

  const selectedInSection = useMemo(() => {
    const ids = new Set<string>();
    if (!currentSection) return ids;
    for (const q of currentSection.questions) {
      if (getMergedQuestionIds(q).some((id) => isSelected(responses[id]))) {
        ids.add(q.id);
      }
    }
    return ids;
  }, [currentSection, responses]);

  const totalSelected = useMemo(() => {
    let n = 0;
    for (const s of sections) {
      for (const q of s.questions) {
        if (isSelected(responses[q.id])) n++;
      }
    }
    return n;
  }, [sections, responses]);

  async function flushSave(
    batch: {
      question_id: string;
      symptom_id: string;
      value: QuestionResponseValue;
    }[]
  ) {
    if (batch.length === 0) return;
    setSaving(true);
    const res = await fetch(`/api/evaluations/${evaluationId}/responses`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ responses: batch }),
    });
    setSaving(false);
    if (!res.ok) {
      const json = await res.json();
      setMessage(json.error ?? "Error al guardar");
    }
  }

  function queueSave(entry: {
    question_id: string;
    symptom_id: string;
    value: QuestionResponseValue;
  }) {
    const idx = pendingSave.current.findIndex(
      (p) => p.question_id === entry.question_id
    );
    if (idx >= 0) pendingSave.current[idx] = entry;
    else pendingSave.current.push(entry);

    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      void flushSave([...pendingSave.current]);
      pendingSave.current = [];
    }, 500);
  }

  function clearSectionResponses(section: PatientSection) {
    const toClear: {
      question_id: string;
      symptom_id: string;
      value: QuestionResponseValue;
    }[] = [];

    setResponses((prev) => {
      const next = { ...prev };
      for (const q of section.questions) {
        for (const qid of getMergedQuestionIds(q)) {
          delete next[qid];
          toClear.push({
            question_id: qid,
            symptom_id: q.symptom_id,
            value: { primary: { value: false } },
          });
        }
      }
      return next;
    });

    for (const entry of toClear) queueSave(entry);
  }

  function handleGateChange(section: PatientSection, value: boolean) {
    saveGateState(evaluationId, section.slug, value);
    setSectionGates((prev) => ({ ...prev, [section.slug]: value }));
    if (!value) clearSectionResponses(section);
  }

  function toggleChip(question: RuntimeQuestion, selected: boolean) {
    const value: QuestionResponseValue = selected
      ? {
          primary: { value: true },
          followups: responses[question.id]?.followups,
        }
      : { primary: { value: false } };

    const questionIds = getMergedQuestionIds(question);
    const symptomIds = getMergedSymptomIds(question);

    setResponses((prev) => {
      const next = { ...prev };
      for (const qid of questionIds) next[qid] = value;
      return next;
    });

    for (let i = 0; i < questionIds.length; i++) {
      queueSave({
        question_id: questionIds[i],
        symptom_id: symptomIds[i] ?? question.symptom_id,
        value,
      });
    }
  }

  function updateFollowup(question: RuntimeQuestion, value: QuestionResponseValue) {
    const merged: QuestionResponseValue = {
      primary: { value: true },
      followups: value.followups,
    };
    setResponses((prev) => ({ ...prev, [question.id]: merged }));
    queueSave({
      question_id: question.id,
      symptom_id: question.symptom_id,
      value: merged,
    });
  }

  async function handleComplete() {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    await flushSave(pendingSave.current);
    pendingSave.current = [];

    setCompleting(true);
    const res = await fetch(`/api/evaluations/${evaluationId}/complete`, {
      method: "POST",
    });
    setCompleting(false);
    const json = await res.json();
    if (!res.ok) {
      setMessage(json.error ?? "Error al completar");
      return;
    }
    router.push(BIOMagnetic_EVAL_ROUTES.result(evaluationId));
    router.refresh();
  }

  if (!data) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Text variant="body" color="muted">
          {t("loading")}
        </Text>
      </div>
    );
  }

  if (data.evaluation.status === "completed") {
    router.replace(BIOMagnetic_EVAL_ROUTES.result(evaluationId));
    return null;
  }

  if (!questionnaire || sections.length === 0) {
    return (
      <div className="mx-auto max-w-lg rounded-[var(--ps-radius-lg)] border border-[color:var(--ps-semantic-border-default)] bg-[color:var(--ps-semantic-surface-default)] p-[var(--ps-space-8)] text-center">
        <Text variant="body" color="muted">
          {t("noQuestionnaire")}
        </Text>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      <WizardProgress
        currentStep={step + 1}
        totalSteps={sections.length}
        statusLabel={t("stepLabel", { current: step + 1, total: sections.length })}
        detailLabel={saving ? t("saving") : t("autosave")}
        className="mb-[var(--ps-space-8)]"
      />
      <Text variant="helper" color="muted" className="mb-[var(--ps-space-6)]">
        {t("signalsSelected", { count: totalSelected })}
      </Text>

      {currentSection && (
        <SectionStep
          section={currentSection}
          gateOpen={currentGate}
          onGateChange={(v) => handleGateChange(currentSection, v)}
          selectedIds={selectedInSection}
          responses={responses}
          onToggle={toggleChip}
          onFollowup={updateFollowup}
        />
      )}

      {message ? (
        <Text
          variant="body-sm"
          color="error"
          className="mt-[var(--ps-space-6)] text-center"
        >
          {message}
        </Text>
      ) : null}

      <WizardFooter
        isFirstStep={step === 0}
        isLastStep={step >= sections.length - 1}
        completing={completing}
        backLabel={t("back")}
        nextLabel={t("next")}
        completeLabel={t("complete")}
        completingLabel={t("completing")}
        onBack={() => setStep((s) => s - 1)}
        onNext={() => setStep((s) => s + 1)}
        onComplete={() => void handleComplete()}
      />
    </div>
  );
}

function SectionStep({
  section,
  gateOpen,
  onGateChange,
  selectedIds,
  responses,
  onToggle,
  onFollowup,
}: {
  section: PatientSection;
  gateOpen: boolean | null;
  onGateChange: (value: boolean) => void;
  selectedIds: Set<string>;
  responses: Record<string, QuestionResponseValue>;
  onToggle: (q: RuntimeQuestion, selected: boolean) => void;
  onFollowup: (q: RuntimeQuestion, value: QuestionResponseValue) => void;
}) {
  const showSymptoms = gateOpen === true;

  const selectedWithFollowups = section.questions.filter(
    (q) => selectedIds.has(q.id) && (q.config.followups?.length ?? 0) > 0
  );

  return (
    <div className="space-y-8">
      <div>
        <h2 className="eval-heading text-3xl text-[var(--foreground)]">
          {section.patientTitle}
        </h2>
        <p className="mt-2 text-base text-[var(--muted)]">{section.patientSubtitle}</p>
      </div>

      <CategoryGate
        question={section.gateQuestion}
        value={gateOpen}
        onChange={onGateChange}
      />

      {showSymptoms && (
        <>
          <p className="text-sm text-[var(--muted)]">
            Toca lo que hayas sentido. No hace falta marcar todo.
          </p>
          <GroupedSymptomGrid
            groups={section.groups}
            selectedIds={selectedIds}
            onToggle={onToggle}
          />
        </>
      )}

      {showSymptoms && selectedWithFollowups.length > 0 && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)]/80 p-6">
          <p className="mb-4 text-sm font-medium text-[var(--muted)]">
            Un poco más sobre lo que marcaste
          </p>
          <div className="space-y-6">
            {selectedWithFollowups.map((q) => (
              <div key={q.id}>
                <p className="mb-2 text-sm font-medium">{q.question_text}</p>
                <QuestionInput
                  followupsOnly
                  inputType={q.input_type}
                  value={responses[q.id] ?? { primary: { value: true } }}
                  onChange={(v) => onFollowup(q, v)}
                  followups={q.config.followups}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
