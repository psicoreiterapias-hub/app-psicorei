import { forwardRef } from "react";

import { cn } from "../../../utilities/cn";
import { labelVariants } from "./label.variants";

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
  optional?: boolean;
}

export const Label = forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, children, required, optional, ...props }, ref) => (
    <label ref={ref} className={cn(labelVariants(), className)} {...props}>
      {children}
      {required ? (
        <span
          className="text-[color:var(--ps-semantic-feedback-errorText)]"
          aria-hidden
        >
          {" "}
          *
        </span>
      ) : null}
      {optional ? (
        <span className="text-[color:var(--ps-semantic-text-muted)] font-normal">
          {" "}
          (opcional)
        </span>
      ) : null}
    </label>
  )
);

Label.displayName = "Label";
