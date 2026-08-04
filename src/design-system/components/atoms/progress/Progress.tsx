import { cn } from "../../../utilities/cn";

export interface ProgressProps {
  value?: number;
  max?: number;
  indeterminate?: boolean;
  label?: string;
  showValueText?: boolean;
  className?: string;
}

export function Progress({
  value = 0,
  max = 100,
  indeterminate = false,
  label,
  showValueText = false,
  className,
}: ProgressProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const valueText = label ?? `${Math.round(pct)}%`;

  return (
    <div className={cn("w-full", className)}>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={indeterminate ? undefined : value}
        aria-valuetext={valueText}
        className="h-1 w-full overflow-hidden rounded-[var(--ps-radius-full)] bg-[color:var(--ps-semantic-background-subtle)]"
      >
        <div
          className={cn(
            "h-full rounded-[var(--ps-radius-full)] bg-[color:var(--ps-semantic-action-primary)] transition-[width] duration-[var(--ps-motion-duration-normal)]",
            indeterminate ? "w-1/3 animate-pulse" : "w-[var(--ps-progress-fill)]"
          )}
          style={
            indeterminate
              ? undefined
              : ({ "--ps-progress-fill": `${pct}%` } as React.CSSProperties)
          }
        />
      </div>
      {showValueText ? (
        <span className="mt-[var(--ps-space-1)] block text-[length:0.75rem] text-[color:var(--ps-semantic-text-muted)]">
          {valueText}
        </span>
      ) : null}
    </div>
  );
}
