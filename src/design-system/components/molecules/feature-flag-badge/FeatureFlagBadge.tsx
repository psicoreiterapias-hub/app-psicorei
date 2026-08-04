import { cn } from "../../../utilities/cn";
import { Badge } from "../../atoms/badge";

export interface FeatureFlagBadgeProps {
  label: string;
  className?: string;
}

export function FeatureFlagBadge({ label, className }: FeatureFlagBadgeProps) {
  return (
    <Badge variant="clinical" size="sm" className={cn(className)}>
      {label}
    </Badge>
  );
}
