import Link from "next/link";

import { cn } from "../../../utilities/cn";
import { Icon, type IconName } from "../../atoms/icon";
import { Text } from "../../atoms/text";

export interface SettingsRowProps {
  label: string;
  value?: string;
  href?: string;
  icon?: IconName;
  onClick?: () => void;
  className?: string;
}

export function SettingsRow({
  label,
  value,
  href,
  icon,
  onClick,
  className,
}: SettingsRowProps) {
  const isInteractive = href != null || onClick != null;

  const content = (
    <>
      <div className="flex min-w-0 flex-1 items-center gap-[var(--ps-space-3)]">
        {icon ? <Icon name={icon} size="sm" className="shrink-0" aria-hidden /> : null}
        <Text variant="body-sm">{label}</Text>
      </div>
      <div className="flex items-center gap-[var(--ps-space-2)]">
        {value ? (
          <Text variant="helper" color="muted" className="truncate">
            {value}
          </Text>
        ) : null}
        {isInteractive ? (
          <Icon
            name="chevronRight"
            size="sm"
            className="text-[color:var(--ps-semantic-text-muted)]"
            aria-hidden
          />
        ) : null}
      </div>
    </>
  );

  const rowClass = cn(
    "flex w-full items-center justify-between gap-[var(--ps-space-3)] rounded-[var(--ps-radius-md)]",
    "border border-[color:var(--ps-semantic-border-default)] bg-[color:var(--ps-semantic-surface-default)]",
    "px-[var(--ps-space-4)] py-[var(--ps-space-3)] text-start",
    isInteractive &&
      "transition-colors hover:bg-[color:var(--ps-semantic-background-subtle)]",
    className
  );

  if (href) {
    return (
      <Link href={href} className={rowClass}>
        {content}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={rowClass}>
        {content}
      </button>
    );
  }

  return <div className={rowClass}>{content}</div>;
}

export interface SettingsSectionProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

export function SettingsSection({ title, children, className }: SettingsSectionProps) {
  return (
    <section className={cn("space-y-[var(--ps-space-2)]", className)}>
      <Text variant="overline" color="muted">
        {title}
      </Text>
      <div className="space-y-[var(--ps-space-2)]">{children}</div>
    </section>
  );
}
