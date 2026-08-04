import { cn } from "../../../utilities/cn";
import { Icon, type IconName } from "../../atoms/icon";
import { Surface } from "../../atoms/surface";
import { Text } from "../../atoms/text";

export interface PlanRecommendationCardProps {
  icon?: IconName;
  emoji?: string;
  title: string;
  body: string;
  disclaimer?: string;
  className?: string;
}

export function PlanRecommendationCard({
  icon = "leaf",
  emoji,
  title,
  body,
  disclaimer,
  className,
}: PlanRecommendationCardProps) {
  return (
    <Surface
      elevation={1}
      padding="md"
      className={cn("space-y-[var(--ps-space-3)]", className)}
    >
      <div className="flex items-start gap-[var(--ps-space-3)]">
        <div
          aria-hidden
          className="flex size-9 shrink-0 items-center justify-center rounded-[var(--ps-radius-md)] bg-[color:var(--ps-semantic-background-subtle)] text-[color:var(--ps-semantic-action-primary)]"
        >
          {emoji ? (
            <span className="text-lg">{emoji}</span>
          ) : (
            <Icon name={icon} size="sm" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <Text variant="subtitle">{title}</Text>
          <Text variant="body-sm" color="muted" className="mt-1">
            {body}
          </Text>
        </div>
      </div>
      {disclaimer ? (
        <Text variant="helper" color="muted">
          {disclaimer}
        </Text>
      ) : null}
    </Surface>
  );
}
