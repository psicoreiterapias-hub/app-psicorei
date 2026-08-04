"use client";

import Link from "next/link";

import { cn } from "../../../utilities/cn";
import { Icon, type IconName } from "../../atoms/icon";
import { Text } from "../../atoms/text";

export interface BottomNavItem {
  id: string;
  label: string;
  href: string;
  icon: IconName;
}

export interface BottomNavigationProps {
  items: BottomNavItem[];
  activeId: string;
  className?: string | undefined;
}

export function BottomNavigation({
  items,
  activeId,
  className,
}: BottomNavigationProps) {
  return (
    <nav
      aria-label="Navegación principal"
      className={cn(
        "fixed inset-x-0 bottom-0 z-[var(--ps-z-sticky)]",
        "border-t border-[color:var(--ps-semantic-border-default)]",
        "bg-[color:var(--ps-semantic-surface-default)]/95 backdrop-blur-md",
        "pb-[max(var(--ps-space-2),env(safe-area-inset-bottom))] pt-[var(--ps-space-2)]",
        className
      )}
    >
      <ul className="mx-auto grid max-w-[length:var(--ps-grid-container-lg)] grid-cols-4 gap-1 px-[var(--ps-space-2)]">
        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <li key={item.id}>
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-[var(--ps-radius-md)]",
                  "transition-colors duration-[var(--ps-motion-duration-normal)]",
                  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ps-semantic-focus-ring)]",
                  isActive
                    ? "text-[color:var(--ps-semantic-action-primary)]"
                    : "text-[color:var(--ps-semantic-text-muted)] hover:text-[color:var(--ps-semantic-text-secondary)]"
                )}
              >
                <Icon name={item.icon} size="sm" aria-hidden />
                <Text variant="caption" className="leading-none">
                  {item.label}
                </Text>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
