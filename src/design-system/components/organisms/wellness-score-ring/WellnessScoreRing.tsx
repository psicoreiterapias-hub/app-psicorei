import { cn } from "../../../utilities/cn";
import { Text } from "../../atoms/text";

export interface WellnessScoreRingProps {
  score: number;
  label: string;
  subtitle?: string;
  className?: string;
}

export function WellnessScoreRing({
  score,
  label,
  subtitle,
  className,
}: WellnessScoreRingProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-[var(--ps-radius-xl)] border border-[color:var(--ps-semantic-border-default)]",
        "bg-[color:var(--ps-semantic-surface-default)] px-[var(--ps-space-6)] py-[var(--ps-space-8)]",
        className
      )}
    >
      <div className="relative size-36">
        <svg viewBox="0 0 128 128" className="size-full -rotate-90">
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke="var(--ps-semantic-background-subtle)"
            strokeWidth="10"
          />
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke="var(--ps-semantic-action-primary)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <Text variant="heading">{clamped}%</Text>
        </div>
      </div>
      <Text variant="body" className="mt-[var(--ps-space-4)] font-medium">
        {label}
      </Text>
      {subtitle ? (
        <Text variant="helper" color="muted" className="mt-1 text-center">
          {subtitle}
        </Text>
      ) : null}
    </div>
  );
}
