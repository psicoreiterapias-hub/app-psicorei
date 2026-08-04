"use client";

import { cn } from "../../../utilities/cn";
import { Text } from "../../atoms/text";

export interface ConsentItem {
  id: string;
  label: string;
  required?: boolean;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export interface ConsentChecklistProps {
  items: ConsentItem[];
  className?: string;
}

export function ConsentChecklist({ items, className }: ConsentChecklistProps) {
  return (
    <ul className={cn("space-y-[var(--ps-space-3)]", className)}>
      {items.map((item) => (
        <li key={item.id}>
          <label className="flex cursor-pointer items-start gap-[var(--ps-space-3)]">
            <input
              type="checkbox"
              checked={item.checked}
              onChange={(event) => item.onChange(event.target.checked)}
              className="mt-1 size-4 shrink-0 accent-[color:var(--ps-semantic-action-primary)]"
            />
            <Text variant="body-sm" className="flex-1">
              {item.label}
              {item.required ? (
                <span className="ml-1 text-[color:var(--ps-semantic-text-muted)]">
                  *
                </span>
              ) : null}
            </Text>
          </label>
        </li>
      ))}
    </ul>
  );
}
