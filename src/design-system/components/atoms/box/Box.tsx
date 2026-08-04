import { forwardRef } from "react";

import { cn } from "../../../utilities/cn";
import { type BoxVariants, boxVariants } from "./box.variants";

export interface BoxProps extends React.HTMLAttributes<HTMLDivElement>, BoxVariants {}

export const Box = forwardRef<HTMLDivElement, BoxProps>(
  ({ className, display, ...props }, ref) => (
    <div ref={ref} className={cn(boxVariants({ display }), className)} {...props} />
  )
);

Box.displayName = "Box";
