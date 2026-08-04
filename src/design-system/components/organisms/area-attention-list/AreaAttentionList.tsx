import { cn } from "../../../utilities/cn";
import { Surface } from "../../atoms/surface";
import { Text } from "../../atoms/text";

export interface AreaAttentionItem {
  id: string;
  label: string;
  level: 0 | 1 | 2 | 3;
}

export interface AreaAttentionListProps {
  title?: string;
  items: AreaAttentionItem[];
  className?: string;
}

function LevelDots({ level }: { level: AreaAttentionItem["level"] }) {
  return (
    <span className="inline-flex gap-1" aria-hidden>
      {[0, 1, 2].map((index) => (
        <span
          key={index}
          className={cn(
            "size-2 rounded-full",
            index < level
              ? "bg-[color:var(--ps-semantic-action-primary)]"
              : "bg-[color:var(--ps-semantic-background-subtle)]"
          )}
        />
      ))}
    </span>
  );
}

export function AreaAttentionList({ title, items, className }: AreaAttentionListProps) {
  return (
    <Surface elevation={1} padding="sm" className={className}>
      {title ? (
        <Text variant="overline" color="muted" className="mb-[var(--ps-space-3)]">
          {title}
        </Text>
      ) : null}
      <ul className="space-y-[var(--ps-space-3)]">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-center justify-between gap-[var(--ps-space-3)]"
          >
            <Text variant="body-sm">{item.label}</Text>
            <LevelDots level={item.level} />
          </li>
        ))}
      </ul>
    </Surface>
  );
}
