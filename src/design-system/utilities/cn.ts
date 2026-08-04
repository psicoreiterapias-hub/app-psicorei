import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function token(name: string): string {
  return `var(--ps-${name})`;
}

export function focusRingClasses(): string {
  return cn(
    "outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ps-semantic-focus-ring)]",
    "focus-visible:ring-opacity-[var(--ps-opacity-focusRing)] focus-visible:ring-offset-2"
  );
}

export function touchTargetMinClasses(
  density: "comfortable" | "default" | "compact"
): string {
  if (density === "compact") {
    return "min-h-[var(--ps-space-8)] min-w-[var(--ps-space-8)]";
  }
  return "min-h-[var(--ps-space-10)] min-w-[var(--ps-space-10)]";
}
