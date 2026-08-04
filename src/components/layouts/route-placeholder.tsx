"use client";

import { EmptyState, type EmptyStateIllustration, Text } from "@/design-system";

export interface RoutePlaceholderProps {
  routeName: string;
  illustration?: EmptyStateIllustration;
  title: string;
  description: string;
  actionLabel?: string;
}

export function RoutePlaceholder({
  routeName,
  illustration = "default",
  title,
  description,
  actionLabel,
}: RoutePlaceholderProps) {
  return (
    <div className="flex flex-1 flex-col">
      <Text variant="overline" color="muted" className="mb-[var(--ps-space-4)]">
        Infraestructura · {routeName}
      </Text>
      <EmptyState
        illustration={illustration}
        title={title}
        description={description}
        action={
          actionLabel
            ? {
                label: actionLabel,
                onClick: () => undefined,
              }
            : undefined
        }
      />
    </div>
  );
}
