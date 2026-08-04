import { cva, type VariantProps } from "class-variance-authority";

import { focusRingClasses } from "../../../utilities/cn";

export const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-[var(--ps-space-2)] font-semibold",
    "transition-[background-color,transform,opacity] duration-[var(--ps-motion-duration-fast)]",
    "ease-[var(--ps-motion-ease-default)]",
    focusRingClasses(),
    "disabled:pointer-events-none disabled:opacity-[var(--ps-opacity-disabled)]",
    "active:scale-[0.98]",
  ].join(" "),
  {
    variants: {
      variant: {
        primary:
          "bg-[color:var(--ps-semantic-action-primary)] text-[color:var(--ps-neutral-950)] hover:bg-[color:var(--ps-semantic-action-primaryHover)]",
        secondary:
          "bg-[color:var(--ps-color-secondary-500)] text-[color:var(--ps-semantic-text-inverse)] hover:bg-[color:var(--ps-color-secondary-400)]",
        ghost:
          "bg-transparent text-[color:var(--ps-color-primary-600)] hover:bg-[color:var(--ps-color-primary-50)]",
        outline:
          "border border-[color:var(--ps-semantic-border-default)] bg-transparent text-[color:var(--ps-semantic-text-primary)] hover:bg-[color:var(--ps-semantic-background-subtle)]",
        danger:
          "bg-[color:var(--ps-color-error-500)] text-[color:var(--ps-semantic-text-inverse)] hover:opacity-90",
      },
      size: {
        sm: "h-8 px-[var(--ps-space-3)] text-[length:0.8125rem] rounded-[var(--ps-radius-md)]",
        md: "h-10 px-[var(--ps-space-4)] text-[length:0.875rem] rounded-[var(--ps-radius-md)] ps-density-comfortable:h-12 ps-density-comfortable:px-[var(--ps-space-5)]",
        lg: "h-12 px-[var(--ps-space-6)] text-[length:1rem] rounded-[var(--ps-radius-md)]",
      },
      fullWidth: {
        true: "w-full",
        false: "w-auto",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
      fullWidth: false,
    },
  }
);

export type ButtonVariants = VariantProps<typeof buttonVariants>;
