import {
  type ElementType,
  forwardRef,
  type HTMLAttributes,
  type ReactNode,
} from "react";

import { cn } from "../../../utilities/cn";
import { type TextVariants, textVariants, variantElementMap } from "./text.variants";

export interface TextProps
  extends Omit<HTMLAttributes<HTMLElement>, "color">, TextVariants {
  as?: ElementType;
  children?: ReactNode;
}

export const Text = forwardRef<HTMLElement, TextProps>(
  ({ className, variant, color, align, truncate, as, ...props }, ref) => {
    const Component = as ?? variantElementMap[variant ?? "body"] ?? "span";
    return (
      <Component
        ref={ref as never}
        className={cn(textVariants({ variant, color, align, truncate }), className)}
        {...props}
      />
    );
  }
);

Text.displayName = "Text";

/** Alias API — same implementation as Text per component library */
export const Typography = Text;
