"use client";

import type { FollowupQuestion } from "@/lib/questionnaire-engine";
import type { QuestionResponseValue } from "@/lib/questionnaire-engine";
import { evaluateWhen } from "@/lib/questionnaire-engine";

interface Props {
  inputType: string;
  value: QuestionResponseValue;
  onChange: (value: QuestionResponseValue) => void;
  followups?: FollowupQuestion[];
  disabled?: boolean;
  /** Chip mode: only render follow-up questions */
  followupsOnly?: boolean;
}

const FREQUENCY_OPTIONS = ["Nunca", "Ocasionalmente", "Frecuentemente", "Siempre"];

export function QuestionInput({
  inputType,
  value,
  onChange,
  followups = [],
  disabled,
  followupsOnly = false,
}: Props) {
  const primary = value.primary?.value;

  function setPrimary(v: boolean | number | string | null) {
    onChange({ ...value, primary: { value: v } });
  }

  function setFollowup(id: string, v: boolean | number | string | null) {
    onChange({
      ...value,
      followups: { ...(value.followups ?? {}), [id]: v },
    });
  }

  const activeFollowups = followups.filter((f) => evaluateWhen(f.when, value));

  if (followupsOnly) {
    return (
      <div className="space-y-3">
        {activeFollowups.map((f) => (
          <div key={f.id}>
            <p className="mb-2 text-sm text-[var(--muted)]">{f.question_text}</p>
            <QuestionInput
              inputType={f.input_type}
              value={{
                primary: { value: value.followups?.[f.id] ?? null },
              }}
              onChange={(v) => setFollowup(f.id, v.primary?.value ?? null)}
              followups={[]}
              disabled={disabled}
            />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {inputType === "boolean" && (
        <div className="flex gap-3">
          <button
            type="button"
            disabled={disabled}
            onClick={() => setPrimary(true)}
            className={`flex-1 rounded-xl border-2 px-4 py-3 font-medium transition ${
              primary === true
                ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]"
            }`}
          >
            Sí
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => setPrimary(false)}
            className={`flex-1 rounded-xl border-2 px-4 py-3 font-medium transition ${
              primary === false
                ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]"
            }`}
          >
            No
          </button>
        </div>
      )}

      {(inputType === "scale_10" ||
        inputType === "intensity" ||
        inputType === "scale") && (
        <div>
          <input
            type="range"
            min={1}
            max={10}
            disabled={disabled}
            value={typeof primary === "number" ? primary : 5}
            onChange={(e) => setPrimary(Number(e.target.value))}
            className="w-full accent-[var(--primary)]"
          />
          <p className="mt-1 text-center text-sm text-[var(--muted)]">
            {typeof primary === "number" ? primary : 5} / 10
          </p>
        </div>
      )}

      {inputType === "frequency" && (
        <div className="grid gap-2 sm:grid-cols-2">
          {FREQUENCY_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              disabled={disabled}
              onClick={() => setPrimary(opt.toLowerCase())}
              className={`rounded-lg border px-3 py-2 text-sm transition ${
                primary === opt.toLowerCase()
                  ? "border-[var(--primary)] bg-green-50 font-medium"
                  : "border-[var(--border)] bg-[var(--card)]"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      )}

      {inputType === "text" && (
        <textarea
          disabled={disabled}
          value={typeof primary === "string" ? primary : ""}
          onChange={(e) => setPrimary(e.target.value)}
          rows={3}
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2"
        />
      )}

      {inputType === "date" && (
        <input
          type="date"
          disabled={disabled}
          value={typeof primary === "string" ? primary : ""}
          onChange={(e) => setPrimary(e.target.value)}
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2"
        />
      )}

      {inputType === "number" && (
        <input
          type="number"
          disabled={disabled}
          value={typeof primary === "number" ? primary : ""}
          onChange={(e) => setPrimary(Number(e.target.value))}
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2"
        />
      )}

      {activeFollowups.length > 0 && (
        <div className="ml-2 space-y-4 border-l-2 border-green-200 pl-4">
          {activeFollowups.map((f) => (
            <div key={f.id}>
              <p className="mb-2 text-sm font-medium text-[var(--foreground)]">
                {f.question_text}
              </p>
              <QuestionInput
                inputType={f.input_type}
                value={{
                  primary: {
                    value: value.followups?.[f.id] ?? null,
                  },
                }}
                onChange={(v) => setFollowup(f.id, v.primary?.value ?? null)}
                followups={[]}
                disabled={disabled}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
