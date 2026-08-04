import { cva, type VariantProps } from "class-variance-authority";

export const badgeVariants = cva(
  "inline-flex items-center gap-[var(--ps-space-1)] rounded-[var(--ps-radius-full)] font-medium",
  {
    variants: {
      variant: {
        neutral:
          "bg-[color:var(--ps-semantic-background-subtle)] text-[color:var(--ps-semantic-text-primary)]",
        primary:
          "bg-[color:var(--ps-color-primary-50)] text-[color:var(--ps-color-primary-700)]",
        secondary:
          "bg-[color:var(--ps-color-secondary-50)] text-[color:var(--ps-color-secondary-700)]",
        success:
          "bg-[color:var(--ps-semantic-feedback-successBg)] text-[color:var(--ps-semantic-feedback-successText)]",
        warning:
          "bg-[color:var(--ps-semantic-feedback-warningBg)] text-[color:var(--ps-semantic-feedback-warningText)]",
        error:
          "bg-[color:var(--ps-semantic-feedback-errorBg)] text-[color:var(--ps-semantic-feedback-errorText)]",
        clinical:
          "bg-[color:var(--ps-color-pro-50)] text-[color:var(--ps-color-pro-700)]",
      },
      size: {
        sm: "px-[var(--ps-space-2)] py-[var(--ps-space-0.5)] text-[length:0.6875rem]",
        md: "px-[var(--ps-space-3)] py-[var(--ps-space-1)] text-[length:0.75rem]",
      },
      dot: {
        true: "pl-[var(--ps-space-2)]",
        false: "",
      },
    },
    defaultVariants: {
      variant: "neutral",
      size: "sm",
      dot: false,
    },
  }
);

export type BadgeVariants = VariantProps<typeof badgeVariants>;
