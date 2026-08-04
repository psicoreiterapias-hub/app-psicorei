import { cn } from "../../../utilities/cn";
import { Progress } from "../../atoms/progress";
import { Text } from "../../atoms/text";

export interface OnboardingStepperProps {
  currentStep: number;
  totalSteps: number;
  label?: string;
  className?: string;
}

export function OnboardingStepper({
  currentStep,
  totalSteps,
  label,
  className,
}: OnboardingStepperProps) {
  const pct = Math.round((currentStep / totalSteps) * 100);

  return (
    <div className={cn("space-y-[var(--ps-space-2)]", className)}>
      <div className="flex items-center justify-between gap-[var(--ps-space-3)]">
        <Text variant="overline" color="muted">
          {label ?? `Paso ${currentStep} de ${totalSteps}`}
        </Text>
        <Text variant="helper" color="muted">
          {pct}%
        </Text>
      </div>
      <Progress
        value={currentStep}
        max={totalSteps}
        label={label ?? `Paso ${currentStep} de ${totalSteps}`}
      />
    </div>
  );
}
