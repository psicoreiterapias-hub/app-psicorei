import { forwardRef } from "react";

import { cn } from "../../../utilities/cn";
import { type FlexVariants, flexVariants } from "./flex.variants";

export interface FlexProps extends React.HTMLAttributes<HTMLDivElement>, FlexVariants {}

export const Flex = forwardRef<HTMLDivElement, FlexProps>(
  ({ className, direction, align, justify, gap, wrap, inline, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        flexVariants({ direction, align, justify, gap, wrap, inline }),
        className
      )}
      {...props}
    />
  )
);

Flex.displayName = "Flex";
