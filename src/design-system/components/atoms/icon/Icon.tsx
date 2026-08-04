import { cn } from "../../../utilities/cn";
import { ICON_REGISTRY, type IconName } from "./icon.registry";
import { type IconVariants, iconVariants } from "./icon.variants";

export interface IconProps extends IconVariants {
  name: IconName;
  className?: string;
  "aria-hidden"?: boolean;
  "aria-label"?: string;
}

export function Icon({
  name,
  size,
  className,
  "aria-hidden": ariaHidden = true,
  "aria-label": ariaLabel,
}: IconProps) {
  const LucideIcon = ICON_REGISTRY[name];
  return (
    <LucideIcon
      className={cn(iconVariants({ size }), className)}
      aria-hidden={ariaHidden}
      aria-label={ariaLabel}
    />
  );
}

export type { IconName };
