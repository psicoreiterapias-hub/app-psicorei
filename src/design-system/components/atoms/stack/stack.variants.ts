import { cva, type VariantProps } from "class-variance-authority";

export const stackVariants = cva("flex", {
  variants: {
    direction: {
      vertical: "flex-col",
      horizontal: "flex-row",
    },
    align: {
      start: "items-start",
      center: "items-center",
      end: "items-end",
      stretch: "items-stretch",
    },
    justify: {
      start: "justify-start",
      center: "justify-center",
      end: "justify-end",
      between: "justify-between",
    },
    gap: {
      none: "gap-0",
      xs: "gap-[var(--ps-space-1)]",
      sm: "gap-[var(--ps-space-2)]",
      md: "gap-[var(--ps-space-4)]",
      lg: "gap-[var(--ps-space-6)]",
      xl: "gap-[var(--ps-space-8)]",
    },
    wrap: {
      true: "flex-wrap",
      false: "flex-nowrap",
    },
  },
  defaultVariants: {
    direction: "vertical",
    align: "stretch",
    justify: "start",
    gap: "md",
    wrap: false,
  },
});

export type StackVariants = VariantProps<typeof stackVariants>;
