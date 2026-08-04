"use client";

import {
  PAGE_TRANSITION_CLASS,
  type PageTransitionVariant,
} from "../motion/transitions";
import { cn } from "../utilities/cn";

export interface PageTransitionProps {
  variant?: PageTransitionVariant;
  className?: string;
  children: React.ReactNode;
}

export function PageTransition({
  variant = "fade",
  className,
  children,
}: PageTransitionProps) {
  return (
    <div className={cn(PAGE_TRANSITION_CLASS[variant], className)}>{children}</div>
  );
}
