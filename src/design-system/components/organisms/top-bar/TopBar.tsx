"use client";

import Link from "next/link";

import { cn } from "../../../utilities/cn";
import { Avatar } from "../../atoms/avatar";
import { IconButton } from "../../atoms/icon-button";
import { Text } from "../../atoms/text";

export interface TopBarProps {
  title: string;
  showBack?: boolean | undefined;
  backHref?: string | undefined;
  onBack?: (() => void) | undefined;
  showNotifications?: boolean | undefined;
  onNotificationsClick?: (() => void) | undefined;
  avatarFallback?: string | undefined;
  avatarHref?: string | undefined;
  className?: string | undefined;
}

export function TopBar({
  title,
  showBack = false,
  backHref,
  onBack,
  showNotifications = false,
  onNotificationsClick,
  avatarFallback = "Tú",
  avatarHref,
  className,
}: TopBarProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-[var(--ps-z-sticky)]",
        "border-b border-[color:var(--ps-semantic-border-default)]",
        "bg-[color:var(--ps-semantic-surface-default)]/95 backdrop-blur-md",
        "px-[var(--ps-space-4)] pb-[var(--ps-space-3)] pt-[max(var(--ps-space-3),env(safe-area-inset-top))]",
        className
      )}
    >
      <div className="mx-auto flex h-11 max-w-[length:var(--ps-grid-container-lg)] items-center gap-[var(--ps-space-2)]">
        <div className="flex min-w-10 items-center justify-start">
          {showBack ? (
            backHref ? (
              <Link href={backHref} aria-label="Volver">
                <IconButton
                  icon="chevronLeft"
                  aria-label="Volver"
                  variant="ghost"
                  size="md"
                />
              </Link>
            ) : (
              <IconButton
                icon="chevronLeft"
                aria-label="Volver"
                variant="ghost"
                size="md"
                onClick={onBack}
              />
            )
          ) : null}
        </div>

        <Text variant="subtitle" className="flex-1 truncate text-center">
          {title}
        </Text>

        <div className="flex min-w-10 items-center justify-end gap-1">
          {showNotifications ? (
            <IconButton
              icon="bell"
              aria-label="Notificaciones"
              variant="ghost"
              size="md"
              onClick={onNotificationsClick}
            />
          ) : null}
          {avatarHref ? (
            <Link href={avatarHref} aria-label="Ir al perfil">
              <Avatar fallback={avatarFallback} size="sm" />
            </Link>
          ) : (
            <Avatar fallback={avatarFallback} size="sm" />
          )}
        </div>
      </div>
    </header>
  );
}
