import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "../../../utilities/cn";

const skeletonVariants = cva(
  "animate-pulse bg-[color:var(--ps-semantic-background-subtle)]",
  {
    variants: {
      variant: {
        text: "h-4 w-full rounded-[var(--ps-radius-sm)]",
        circle: "rounded-[var(--ps-radius-full)]",
        rect: "rounded-[var(--ps-radius-md)]",
      },
    },
    defaultVariants: {
      variant: "text",
    },
  }
);

function formatDimension(value: string | number): string {
  return typeof value === "number" ? `${value}px` : value;
}

export interface SkeletonProps
  extends
    Omit<React.HTMLAttributes<HTMLDivElement>, "style">,
    VariantProps<typeof skeletonVariants> {
  width?: string | number;
  height?: string | number;
}

export function Skeleton({
  variant,
  className,
  width,
  height,
  ...props
}: SkeletonProps) {
  const customProperties: Record<string, string> = {};
  if (width !== undefined) {
    customProperties["--ps-skeleton-width"] = formatDimension(width);
  }
  if (height !== undefined) {
    customProperties["--ps-skeleton-height"] = formatDimension(height);
  }

  return (
    <div
      aria-hidden
      className={cn(
        skeletonVariants({ variant }),
        width !== undefined && "w-[var(--ps-skeleton-width)]",
        height !== undefined && "h-[var(--ps-skeleton-height)]",
        className
      )}
      {...(Object.keys(customProperties).length > 0
        ? {
            style: customProperties,
          }
        : {})}
      {...props}
    />
  );
}
