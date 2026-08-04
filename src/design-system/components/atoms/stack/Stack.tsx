import { forwardRef } from "react";

import { cn } from "../../../utilities/cn";
import { type StackVariants, stackVariants } from "./stack.variants";

export interface StackProps
  extends React.HTMLAttributes<HTMLDivElement>, StackVariants {}

export const Stack = forwardRef<HTMLDivElement, StackProps>(
  ({ className, direction, align, justify, gap, wrap, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(stackVariants({ direction, align, justify, gap, wrap }), className)}
      {...props}
    />
  )
);

Stack.displayName = "Stack";
