import Link from "next/link";

import { cn } from "../../../utilities/cn";
import { Badge } from "../../atoms/badge";
import { Button } from "../../atoms/button";
import { Icon, type IconName } from "../../atoms/icon";
import { Surface } from "../../atoms/surface";
import { Text } from "../../atoms/text";

export interface EvaluationCardProps {
  icon: IconName;
  title: string;
  subtitle: string;
  duration: string;
  actionLabel: string;
  href?: string;
  onAction?: () => void;
  disabled?: boolean;
  badge?: string;
  className?: string;
}

export function EvaluationCard({
  icon,
  title,
  subtitle,
  duration,
  actionLabel,
  href,
  onAction,
  disabled = false,
  badge,
  className,
}: EvaluationCardProps) {
  return (
    <Surface
      elevation={1}
      padding="md"
      className={cn("space-y-[var(--ps-space-4)]", className)}
    >
      <div className="flex items-start gap-[var(--ps-space-3)]">
        <div
          aria-hidden
          className="flex size-10 shrink-0 items-center justify-center rounded-[var(--ps-radius-md)] bg-[color:var(--ps-semantic-background-subtle)] text-[color:var(--ps-semantic-action-primary)]"
        >
          <Icon name={icon} size="md" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-[var(--ps-space-2)]">
            <Text variant="subtitle">{title}</Text>
            {badge ? <Badge variant="secondary">{badge}</Badge> : null}
          </div>
          <Text variant="body-sm" color="muted">
            {subtitle}
          </Text>
          <Text variant="helper" color="muted" className="mt-1">
            {duration}
          </Text>
        </div>
      </div>
      {href && !disabled ? (
        <Button asChild className="w-full">
          <Link href={href}>{actionLabel}</Link>
        </Button>
      ) : (
        <Button className="w-full" disabled={disabled} onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </Surface>
  );
}
