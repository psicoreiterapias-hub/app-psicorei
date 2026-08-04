import { cva, type VariantProps } from "class-variance-authority";

export const textVariants = cva(
  "font-sans text-[color:var(--ps-semantic-text-primary)]",
  {
    variants: {
      variant: {
        display:
          "text-[length:var(--ps-font-display-size,2.5rem)] leading-[1.15] tracking-[-0.03em] font-semibold",
        "display-sm":
          "text-[length:2rem] leading-[1.2] tracking-[-0.025em] font-semibold",
        heading:
          "text-[length:1.75rem] leading-[1.25] tracking-[-0.02em] font-semibold",
        title: "text-[length:1.375rem] leading-[1.3] tracking-[-0.015em] font-semibold",
        subtitle: "text-[length:1.125rem] leading-[1.4] font-medium",
        "body-lg": "text-[length:1.0625rem] leading-[1.6]",
        body: "text-[length:1rem] leading-[1.55]",
        "body-sm": "text-[length:0.875rem] leading-[1.5]",
        caption: "text-[length:0.75rem] leading-[1.45] tracking-[0.01em]",
        overline:
          "text-[length:0.6875rem] leading-[1.4] tracking-[0.08em] font-semibold uppercase",
        helper: "text-[length:0.75rem] leading-[1.4]",
      },
      color: {
        primary: "text-[color:var(--ps-semantic-text-primary)]",
        secondary: "text-[color:var(--ps-semantic-text-secondary)]",
        muted: "text-[color:var(--ps-semantic-text-muted)]",
        disabled: "text-[color:var(--ps-semantic-text-disabled)]",
        inherit: "text-inherit",
        success: "text-[color:var(--ps-semantic-feedback-successText)]",
        warning: "text-[color:var(--ps-semantic-feedback-warningText)]",
        error: "text-[color:var(--ps-semantic-feedback-errorText)]",
      },
      align: {
        start: "text-start",
        center: "text-center",
        end: "text-end",
      },
      truncate: {
        true: "truncate",
        false: "",
      },
    },
    defaultVariants: {
      variant: "body",
      color: "primary",
      align: "start",
      truncate: false,
    },
  }
);

export type TextVariants = VariantProps<typeof textVariants>;

export const variantElementMap = {
  display: "h1",
  "display-sm": "h1",
  heading: "h2",
  title: "h3",
  subtitle: "h4",
  "body-lg": "p",
  body: "p",
  "body-sm": "p",
  caption: "span",
  overline: "span",
  helper: "span",
} as const;
