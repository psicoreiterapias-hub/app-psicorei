import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "../../../utilities/cn";
import { Icon } from "../icon";

const spinnerVariants = cva(
  "animate-spin text-[color:var(--ps-semantic-action-primary)]",
  {
    variants: {
      size: {
        sm: "h-4 w-4",
        md: "h-5 w-5",
        lg: "h-8 w-8",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

export interface SpinnerProps extends VariantProps<typeof spinnerVariants> {
  className?: string;
  label?: string;
}

export function Spinner({ size, className, label = "Cargando" }: SpinnerProps) {
  return (
    <span role="status" aria-label={label} className="inline-flex">
      <Icon
        name="loader"
        size="md"
        className={cn(spinnerVariants({ size }), className)}
        aria-hidden
      />
    </span>
  );
}
