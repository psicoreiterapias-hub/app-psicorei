"use client";

import type { RuntimeQuestion } from "@/lib/questionnaire-engine";
import type { PatientQuestionGroup } from "@/lib/questionnaire-engine/patient-ux/organize-questionnaire";

import { SymptomChipGrid } from "./symptom-chip-grid";

interface Props {
  groups: PatientQuestionGroup[];
  selectedIds: Set<string>;
  onToggle: (question: RuntimeQuestion, selected: boolean) => void;
}

export function GroupedSymptomGrid({ groups, selectedIds, onToggle }: Props) {
  return (
    <div className="space-y-8">
      {groups.map((group) => (
        <div key={group.id}>
          {group.label ? (
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">
              {group.label}
            </h3>
          ) : null}
          <SymptomChipGrid
            questions={group.questions}
            selectedIds={selectedIds}
            onToggle={onToggle}
          />
        </div>
      ))}
    </div>
  );
}
