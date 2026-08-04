import Link from "next/link";

import { cn } from "../../../utilities/cn";
import { Icon } from "../../atoms/icon";
import { Surface } from "../../atoms/surface";
import { Text } from "../../atoms/text";

export interface EvaluationTimelineItemProps {
  id: string;
  dateLabel: string;
  typeLabel: string;
  summary: string;
  href: string;
  className?: string;
}

export function EvaluationTimelineItem({
  dateLabel,
  typeLabel,
  summary,
  href,
  className,
}: EvaluationTimelineItemProps) {
  return (
    <Link href={href} className={cn("block", className)}>
      <Surface
        elevation={1}
        padding="sm"
        className="flex items-center justify-between gap-[var(--ps-space-3)]"
      >
        <div className="min-w-0">
          <Text variant="overline" color="muted">
            {dateLabel}
          </Text>
          <Text variant="body-sm" className="font-medium">
            {typeLabel}
          </Text>
          <Text variant="helper" color="muted">
            {summary}
          </Text>
        </div>
        <Icon
          name="chevronRight"
          size="sm"
          className="shrink-0 text-[color:var(--ps-semantic-text-muted)]"
          aria-hidden
        />
      </Surface>
    </Link>
  );
}

export interface EvaluationTimelineProps {
  items: EvaluationTimelineItemProps[];
  className?: string;
}

export function EvaluationTimeline({ items, className }: EvaluationTimelineProps) {
  return (
    <ul className={cn("space-y-[var(--ps-space-3)]", className)}>
      {items.map((item) => (
        <li key={item.id}>
          <EvaluationTimelineItem {...item} />
        </li>
      ))}
    </ul>
  );
}
