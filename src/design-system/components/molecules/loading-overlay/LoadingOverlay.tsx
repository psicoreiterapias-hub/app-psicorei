"use client";

import { cn } from "../../../utilities/cn";
import { Text } from "../../atoms/text";
import { ContentSkeleton } from "../content-skeleton";

export interface LoadingOverlayProps {
  visible?: boolean | undefined;
  message?: string | undefined;
  skeletonVariant?: "cards" | "list" | "profile" | "dashboard";
  className?: string | undefined;
}

export function LoadingOverlay({
  visible = false,
  message = "Un momento…",
  skeletonVariant = "dashboard",
  className,
}: LoadingOverlayProps) {
  if (!visible) {
    return null;
  }

  return (
    <div
      className={cn(
        "absolute inset-0 z-[var(--ps-z-modal)] flex flex-col gap-[var(--ps-space-4)]",
        "bg-[color:var(--ps-semantic-background-default)]/92 backdrop-blur-[2px]",
        "px-[var(--ps-space-4)] pt-[var(--ps-space-6)]",
        "ps-overlay-transition",
        className
      )}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <Text variant="body-sm" color="muted">
        {message}
      </Text>
      <ContentSkeleton variant={skeletonVariant} />
    </div>
  );
}
