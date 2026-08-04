import Link from "next/link";

import { cn } from "../../../utilities/cn";
import { Icon, type IconName } from "../../atoms/icon";
import { Surface } from "../../atoms/surface";
import { Text } from "../../atoms/text";

export interface NavActionCardProps {
  icon: IconName;
  title: string;
  description?: string;
  href: string;
  locked?: boolean;
  className?: string;
}

export function NavActionCard({
  icon,
  title,
  description,
  href,
  locked = false,
  className,
}: NavActionCardProps) {
  return (
    <Link
      href={locked ? "#" : href}
      aria-disabled={locked}
      className={cn("block", className)}
    >
      <Surface
        elevation={1}
        padding="sm"
        className={cn(
          "flex items-center gap-[var(--ps-space-3)] transition-opacity",
          locked && "pointer-events-none opacity-60"
        )}
      >
        <div
          aria-hidden
          className="flex size-9 shrink-0 items-center justify-center rounded-[var(--ps-radius-md)] bg-[color:var(--ps-semantic-background-subtle)] text-[color:var(--ps-semantic-action-primary)]"
        >
          <Icon name={icon} size="sm" />
        </div>
        <div className="min-w-0 flex-1">
          <Text variant="body-sm" className="font-medium">
            {title}
          </Text>
          {description ? (
            <Text variant="helper" color="muted">
              {description}
            </Text>
          ) : null}
        </div>
        <Icon
          name={locked ? "lock" : "chevronRight"}
          size="sm"
          className="text-[color:var(--ps-semantic-text-muted)]"
          aria-hidden
        />
      </Surface>
    </Link>
  );
}
