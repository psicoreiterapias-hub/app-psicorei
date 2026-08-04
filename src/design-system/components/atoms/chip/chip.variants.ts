import { cva, type VariantProps } from "class-variance-authority";

import { focusRingClasses } from "../../../utilities/cn";

export const chipVariants = cva(
  [
    "inline-flex items-center gap-[var(--ps-space-2)] rounded-[var(--ps-radius-full)]",
    "border text-[length:0.875rem] leading-snug",
    "transition-[background-color,border-color] duration-[var(--ps-motion-duration-normal)]",
    focusRingClasses(),
  ].join(" "),
  {
    variants: {
      selected: {
        true: "border-[color:var(--ps-color-primary-200)] bg-[color:var(--ps-color-primary-50)] text-[color:var(--ps-color-primary-700)]",
        false:
          "border-[color:var(--ps-semantic-border-default)] bg-[color:var(--ps-semantic-surface-default)] text-[color:var(--ps-semantic-text-primary)] hover:border-[color:var(--ps-semantic-border-strong)]",
      },
      size: {
        sm: "min-h-8 px-[var(--ps-space-3)] py-[var(--ps-space-1)]",
        md: "min-h-10 px-[var(--ps-space-4)] py-[var(--ps-space-2)] ps-density-comfortable:min-h-11",
      },
      disabled: {
        true: "pointer-events-none opacity-[var(--ps-opacity-disabled)]",
        false: "",
      },
    },
    defaultVariants: {
      selected: false,
      size: "md",
      disabled: false,
    },
  }
);

export type ChipVariants = VariantProps<typeof chipVariants>;
