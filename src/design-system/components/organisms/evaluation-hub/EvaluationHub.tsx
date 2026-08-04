import { cn } from "../../../utilities/cn";
import { Text } from "../../atoms/text";
import { EvaluationCard } from "../../molecules/evaluation-card";

export interface EvaluationHubProps {
  biomagnetic: {
    title: string;
    subtitle: string;
    duration: string;
    actionLabel: string;
    href: string;
  };
  dosha: {
    title: string;
    subtitle: string;
    duration: string;
    actionLabel: string;
    comingSoonLabel: string;
    enabled?: boolean;
    href?: string;
  };
  disclaimer: string;
  className?: string;
}

export function EvaluationHub({
  biomagnetic,
  dosha,
  disclaimer,
  className,
}: EvaluationHubProps) {
  return (
    <div className={cn("flex flex-col gap-[var(--ps-space-4)]", className)}>
      <EvaluationCard
        icon="fileText"
        title={biomagnetic.title}
        subtitle={biomagnetic.subtitle}
        duration={biomagnetic.duration}
        actionLabel={biomagnetic.actionLabel}
        href={biomagnetic.href}
      />
      <EvaluationCard
        icon="moon"
        title={dosha.title}
        subtitle={dosha.subtitle}
        duration={dosha.duration}
        actionLabel={dosha.enabled ? dosha.actionLabel : dosha.comingSoonLabel}
        {...(dosha.enabled && dosha.href ? { href: dosha.href } : {})}
        disabled={!dosha.enabled}
        {...(!dosha.enabled ? { badge: dosha.comingSoonLabel } : {})}
      />
      <Text variant="helper" color="muted">
        {disclaimer}
      </Text>
    </div>
  );
}
