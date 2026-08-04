import { cn } from "../../../utilities/cn";
import { Button } from "../../atoms/button";

export interface WizardFooterProps {
  onBack?: () => void;
  onNext?: () => void;
  onComplete?: () => void;
  backLabel?: string;
  nextLabel?: string;
  completeLabel?: string;
  completingLabel?: string;
  isFirstStep?: boolean;
  isLastStep?: boolean;
  completing?: boolean;
  className?: string;
}

export function WizardFooter({
  onBack,
  onNext,
  onComplete,
  backLabel = "Anterior",
  nextLabel = "Siguiente",
  completeLabel = "Finalizar",
  completingLabel = "Finalizando…",
  isFirstStep = false,
  isLastStep = false,
  completing = false,
  className,
}: WizardFooterProps) {
  return (
    <div
      className={cn("flex gap-[var(--ps-space-3)] pt-[var(--ps-space-6)]", className)}
    >
      <Button
        type="button"
        variant="outline"
        disabled={isFirstStep}
        onClick={onBack}
        className="shrink-0"
      >
        {backLabel}
      </Button>
      {isLastStep ? (
        <Button
          type="button"
          className="flex-1"
          loading={completing}
          onClick={onComplete}
        >
          {completing ? completingLabel : completeLabel}
        </Button>
      ) : (
        <Button type="button" className="flex-1" onClick={onNext}>
          {nextLabel}
        </Button>
      )}
    </div>
  );
}
