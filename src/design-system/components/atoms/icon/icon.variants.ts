import { cva, type VariantProps } from "class-variance-authority";

export const iconVariants = cva("shrink-0", {
  variants: {
    size: {
      xs: "h-[length:var(--ps-radius-lg)] w-[length:var(--ps-radius-lg)] stroke-[2]",
      sm: "h-4 w-4 stroke-[1.5]",
      md: "h-5 w-5 stroke-[1.5]",
      lg: "h-6 w-6 stroke-[1.5]",
      xl: "h-8 w-8 stroke-[1.5]",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export type IconVariants = VariantProps<typeof iconVariants>;
