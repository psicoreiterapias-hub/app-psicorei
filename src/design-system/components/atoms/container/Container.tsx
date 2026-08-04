import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef } from "react";

import { cn } from "../../../utilities/cn";

const containerVariants = cva(
  "mx-auto w-full px-[var(--ps-space-4)] md:px-[var(--ps-space-6)]",
  {
    variants: {
      size: {
        xs: "max-w-[length:var(--ps-grid-container-xs)]",
        sm: "max-w-[length:var(--ps-grid-container-sm)]",
        md: "max-w-[length:var(--ps-grid-container-md)]",
        lg: "max-w-[length:var(--ps-grid-container-lg)]",
        xl: "max-w-[length:var(--ps-grid-container-xl)]",
        "2xl": "max-w-[length:var(--ps-grid-container-2xl)]",
        full: "max-w-none",
      },
    },
    defaultVariants: {
      size: "lg",
    },
  }
);

export interface ContainerProps
  extends
    React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof containerVariants> {}

export const Container = forwardRef<HTMLDivElement, ContainerProps>(
  ({ className, size, ...props }, ref) => (
    <div ref={ref} className={cn(containerVariants({ size }), className)} {...props} />
  )
);

Container.displayName = "Container";
