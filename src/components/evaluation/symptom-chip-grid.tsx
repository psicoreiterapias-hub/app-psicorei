"use client";

import type { RuntimeQuestion } from "@/lib/questionnaire-engine";
import { patientChipLabel } from "@/lib/questionnaire-engine/patient-ux/question-catalog";
import { chipLabelFromQuestion } from "@/lib/questionnaire-engine/plain-language/chip-label";

interface Props {
  questions: RuntimeQuestion[];
  selectedIds: Set<string>;
  onToggle: (question: RuntimeQuestion, selected: boolean) => void;
}

function displayLabel(q: RuntimeQuestion): string {
  const override = (q.config as { patient_display_override?: string })
    .patient_display_override;
  if (override) return patientChipLabel(override);
  const fromPatient = patientChipLabel(q.question_text);
  if (fromPatient !== q.question_text) return fromPatient;
  return chipLabelFromQuestion(q.question_text);
}

export function SymptomChipGrid({ questions, selectedIds, onToggle }: Props) {
  return (
    <div className="flex flex-wrap gap-2.5">
      {questions.map((q) => {
        const selected = selectedIds.has(q.id);
        const label = displayLabel(q);

        return (
          <button
            key={q.id}
            type="button"
            onClick={() => onToggle(q, !selected)}
            title={q.question_text}
            className={[
              "rounded-full border px-4 py-2.5 text-left text-sm leading-snug transition-all",
              "hover:border-[var(--chip-border-hover)] hover:shadow-sm",
              selected
                ? "border-[var(--primary)] bg-[var(--chip-selected)] text-[var(--foreground)] shadow-sm ring-1 ring-[var(--primary)]/20"
                : "border-[var(--chip-border)] bg-[var(--card)] text-[var(--foreground)]",
            ].join(" ")}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
