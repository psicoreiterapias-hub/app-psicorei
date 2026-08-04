import { cn } from "../../../utilities/cn";
import { type BadgeVariants, badgeVariants } from "./badge.variants";

export interface BadgeProps extends BadgeVariants {
  children: React.ReactNode;
  className?: string;
}

export function Badge({ variant, size, dot, children, className }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, size, dot }), className)}>
      {dot ? (
        <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" aria-hidden />
      ) : null}
      {children}
    </span>
  );
}
