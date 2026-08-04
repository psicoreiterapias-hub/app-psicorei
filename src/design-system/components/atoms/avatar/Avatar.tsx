import { cn } from "../../../utilities/cn";
import { type AvatarVariants, avatarVariants } from "./avatar.variants";

export interface AvatarProps extends AvatarVariants {
  src?: string;
  alt?: string;
  fallback?: string;
  className?: string;
}

function initials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function Avatar({ src, alt, fallback = "?", size, className }: AvatarProps) {
  if (src) {
    return (
      <img
        src={src}
        alt={alt ?? ""}
        className={cn(avatarVariants({ size }), "object-cover", className)}
      />
    );
  }

  return (
    <span
      className={cn(avatarVariants({ size }), className)}
      role="img"
      aria-label={alt ?? fallback}
    >
      {initials(fallback)}
    </span>
  );
}
