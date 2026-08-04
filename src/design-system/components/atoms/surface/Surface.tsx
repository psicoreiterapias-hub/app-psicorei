import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef } from "react";

import { cn } from "../../../utilities/cn";

export const surfaceVariants = cva("bg-[color:var(--ps-semantic-surface-default)]", {
  variants: {
    elevation: {
      0: "",
      1: "border border-[color:var(--ps-semantic-border-default)]",
      2: "shadow-[var(--ps-shadow-2)]",
      3: "shadow-[var(--ps-shadow-3)]",
    },
    radius: {
      none: "rounded-none",
      sm: "rounded-[var(--ps-radius-sm)]",
      md: "rounded-[var(--ps-radius-md)]",
      lg: "rounded-[var(--ps-radius-lg)]",
      xl: "rounded-[var(--ps-radius-xl)]",
    },
    padding: {
      none: "p-0",
      sm: "p-[var(--ps-space-4)]",
      md: "p-[var(--ps-space-6)]",
      lg: "p-[var(--ps-space-8)]",
    },
  },
  defaultVariants: {
    elevation: 1,
    radius: "lg",
    padding: "md",
  },
});

export interface SurfaceProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof surfaceVariants> {}

export const Surface = forwardRef<HTMLDivElement, SurfaceProps>(
  ({ className, elevation, radius, padding, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(surfaceVariants({ elevation, radius, padding }), className)}
      {...props}
    />
  )
);

Surface.displayName = "Surface";
