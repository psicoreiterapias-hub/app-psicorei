import { cn } from "../../../utilities/cn";
import { Skeleton } from "../../atoms/skeleton";
import { Stack } from "../../atoms/stack";

export interface ContentSkeletonProps {
  variant?: "cards" | "list" | "profile" | "dashboard";
  className?: string | undefined;
}

export function ContentSkeleton({
  variant = "dashboard",
  className,
}: ContentSkeletonProps) {
  if (variant === "profile") {
    return (
      <Stack gap="md" className={className}>
        <div className="flex items-center gap-[var(--ps-space-4)]">
          <Skeleton variant="circle" width={64} height={64} className="ps-shimmer" />
          <Stack gap="sm" className="flex-1">
            <Skeleton height={20} width="60%" className="ps-shimmer" />
            <Skeleton height={14} width="40%" className="ps-shimmer" />
          </Stack>
        </div>
        <Skeleton height={120} className="ps-shimmer" />
      </Stack>
    );
  }

  if (variant === "list") {
    return (
      <Stack gap="sm" className={className}>
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} height={72} className="ps-shimmer" />
        ))}
      </Stack>
    );
  }

  if (variant === "cards") {
    return (
      <div className={cn("grid gap-[var(--ps-space-4)]", className)}>
        {Array.from({ length: 2 }).map((_, index) => (
          <Skeleton key={index} height={140} className="ps-shimmer" />
        ))}
      </div>
    );
  }

  return (
    <Stack gap="md" className={className}>
      <Skeleton height={28} width="55%" className="ps-shimmer" />
      <Skeleton height={160} className="ps-shimmer" />
      <div className="grid grid-cols-2 gap-[var(--ps-space-3)]">
        <Skeleton height={96} className="ps-shimmer" />
        <Skeleton height={96} className="ps-shimmer" />
      </div>
    </Stack>
  );
}
