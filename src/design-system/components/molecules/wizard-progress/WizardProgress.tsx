import { cn } from "../../../utilities/cn";
import { Progress } from "../../atoms/progress";
import { Text } from "../../atoms/text";

export interface WizardProgressProps {
  currentStep: number;
  totalSteps: number;
  statusLabel?: string;
  detailLabel?: string;
  className?: string;
}

export function WizardProgress({
  currentStep,
  totalSteps,
  statusLabel,
  detailLabel,
  className,
}: WizardProgressProps) {
  const pct = totalSteps > 0 ? Math.round((currentStep / totalSteps) * 100) : 0;

  return (
    <div className={cn("space-y-[var(--ps-space-2)]", className)}>
      <div className="flex items-center justify-between gap-[var(--ps-space-3)]">
        <Text variant="body-sm" color="muted">
          {statusLabel ?? `Paso ${currentStep} de ${totalSteps}`}
        </Text>
        {detailLabel ? (
          <Text variant="helper" color="muted">
            {detailLabel}
          </Text>
        ) : null}
      </div>
      <Progress value={pct} max={100} label={`Paso ${currentStep} de ${totalSteps}`} />
    </div>
  );
}
