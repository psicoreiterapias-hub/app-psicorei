import { cva, type VariantProps } from "class-variance-authority";

export const avatarVariants = cva(
  "inline-flex items-center justify-center overflow-hidden rounded-[var(--ps-radius-full)] bg-[color:var(--ps-color-primary-50)] text-[color:var(--ps-color-primary-700)] font-semibold",
  {
    variants: {
      size: {
        xs: "h-6 w-6 text-[length:0.625rem]",
        sm: "h-8 w-8 text-[length:0.75rem]",
        md: "h-10 w-10 text-[length:0.875rem]",
        lg: "h-12 w-12 text-[length:1rem]",
        xl: "h-16 w-16 text-[length:1.25rem]",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

export type AvatarVariants = VariantProps<typeof avatarVariants>;
