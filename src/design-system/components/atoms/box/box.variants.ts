import { cva, type VariantProps } from "class-variance-authority";

export const boxVariants = cva("", {
  variants: {
    display: {
      block: "block",
      inline: "inline",
      "inline-block": "inline-block",
      flex: "flex",
      grid: "grid",
      none: "hidden",
    },
  },
  defaultVariants: {
    display: "block",
  },
});

export type BoxVariants = VariantProps<typeof boxVariants>;
