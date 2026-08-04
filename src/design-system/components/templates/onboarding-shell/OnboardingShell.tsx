import { cn } from "../../../utilities/cn";
import { Container } from "../../atoms/container";
import { Text } from "../../atoms/text";
import { OnboardingStepper } from "../../molecules/onboarding-stepper";

export interface OnboardingShellProps {
  step: number;
  totalSteps?: number;
  stepLabel?: string;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

export function OnboardingShell({
  step,
  totalSteps = 3,
  stepLabel,
  title,
  description,
  children,
  footer,
  className,
}: OnboardingShellProps) {
  return (
    <div
      className={cn(
        "flex min-h-[100dvh] flex-col bg-[color:var(--ps-semantic-background-default)]",
        className
      )}
    >
      <Container
        size="sm"
        className="flex flex-1 flex-col px-[var(--ps-space-4)] py-[var(--ps-space-8)]"
      >
        <OnboardingStepper
          currentStep={step}
          totalSteps={totalSteps}
          {...(stepLabel ? { label: stepLabel } : {})}
          className="mb-[var(--ps-space-6)]"
        />
        <div className="mb-[var(--ps-space-6)] space-y-[var(--ps-space-2)]">
          <Text variant="title">{title}</Text>
          {description ? (
            <Text variant="body" color="muted">
              {description}
            </Text>
          ) : null}
        </div>
        <div className="flex-1">{children}</div>
        {footer ? <div className="mt-[var(--ps-space-6)]">{footer}</div> : null}
      </Container>
    </div>
  );
}
