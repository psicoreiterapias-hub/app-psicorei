import { cva, type VariantProps } from "class-variance-authority";

import { focusRingClasses } from "../../../utilities/cn";

export const iconButtonVariants = cva(
  [
    "inline-flex items-center justify-center rounded-[var(--ps-radius-md)]",
    "transition-colors duration-[var(--ps-motion-duration-fast)]",
    focusRingClasses(),
    "disabled:pointer-events-none disabled:opacity-[var(--ps-opacity-disabled)]",
  ].join(" "),
  {
    variants: {
      variant: {
        ghost: "hover:bg-[color:var(--ps-semantic-background-subtle)]",
        outline:
          "border border-[color:var(--ps-semantic-border-default)] hover:bg-[color:var(--ps-semantic-background-subtle)]",
        primary:
          "bg-[color:var(--ps-semantic-action-primary)] text-[color:var(--ps-neutral-950)]",
      },
      size: {
        sm: "h-8 w-8",
        md: "h-10 w-10 min-h-[var(--ps-space-10)] min-w-[var(--ps-space-10)]",
        lg: "h-12 w-12 min-h-[var(--ps-space-12)] min-w-[var(--ps-space-12)]",
      },
    },
    defaultVariants: {
      variant: "ghost",
      size: "md",
    },
  }
);

export type IconButtonVariants = VariantProps<typeof iconButtonVariants>;
