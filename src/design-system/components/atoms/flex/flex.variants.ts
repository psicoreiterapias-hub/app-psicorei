import { cva, type VariantProps } from "class-variance-authority";

export const flexVariants = cva("flex", {
  variants: {
    direction: {
      row: "flex-row",
      column: "flex-col",
      "row-reverse": "flex-row-reverse",
      "column-reverse": "flex-col-reverse",
    },
    align: {
      start: "items-start",
      center: "items-center",
      end: "items-end",
      baseline: "items-baseline",
      stretch: "items-stretch",
    },
    justify: {
      start: "justify-start",
      center: "justify-center",
      end: "justify-end",
      between: "justify-between",
      around: "justify-around",
    },
    gap: {
      none: "gap-0",
      xs: "gap-[var(--ps-space-1)]",
      sm: "gap-[var(--ps-space-2)]",
      md: "gap-[var(--ps-space-4)]",
      lg: "gap-[var(--ps-space-6)]",
    },
    wrap: {
      wrap: "flex-wrap",
      nowrap: "flex-nowrap",
    },
    inline: {
      true: "inline-flex",
      false: "flex",
    },
  },
  defaultVariants: {
    direction: "row",
    align: "center",
    justify: "start",
    gap: "md",
    wrap: "nowrap",
    inline: false,
  },
});

export type FlexVariants = VariantProps<typeof flexVariants>;
