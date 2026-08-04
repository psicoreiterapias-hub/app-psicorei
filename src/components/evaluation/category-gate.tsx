"use client";

interface Props {
  question: string;
  value: boolean | null;
  onChange: (value: boolean) => void;
}

export function CategoryGate({ question, value, onChange }: Props) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
      <p className="text-lg font-medium leading-snug text-[var(--foreground)]">
        {question}
      </p>
      <div className="mt-4 flex gap-3">
        <button
          type="button"
          onClick={() => onChange(true)}
          className={[
            "flex-1 rounded-full border px-5 py-3 text-sm font-medium transition-all",
            value === true
              ? "border-[var(--primary)] bg-[var(--chip-selected)] text-[var(--foreground)] ring-1 ring-[var(--primary)]/20"
              : "border-[var(--chip-border)] bg-[var(--card)] hover:border-[var(--chip-border-hover)]",
          ].join(" ")}
        >
          Sí
        </button>
        <button
          type="button"
          onClick={() => onChange(false)}
          className={[
            "flex-1 rounded-full border px-5 py-3 text-sm font-medium transition-all",
            value === false
              ? "border-[var(--primary)] bg-[var(--chip-selected)] text-[var(--foreground)] ring-1 ring-[var(--primary)]/20"
              : "border-[var(--chip-border)] bg-[var(--card)] hover:border-[var(--chip-border-hover)]",
          ].join(" ")}
        >
          No
        </button>
      </div>
      {value === false && (
        <p className="mt-3 text-sm text-[var(--muted)]">
          Entendido. Puedes pasar a la siguiente parte.
        </p>
      )}
    </div>
  );
}
