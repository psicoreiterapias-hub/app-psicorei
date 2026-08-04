"use client";

import { useNotificationContext } from "../../../providers/NotificationProvider";
import { cn } from "../../../utilities/cn";
import { Button } from "../../atoms/button";
import { IconButton } from "../../atoms/icon-button";
import { Surface } from "../../atoms/surface";
import { Text } from "../../atoms/text";

export function NotificationHost({ className }: { className?: string | undefined }) {
  const { toasts, banners, dismiss } = useNotificationContext();

  return (
    <>
      {banners.length > 0 ? (
        <div className={cn("w-full", className)}>
          {banners.map((banner) => (
            <Surface
              key={banner.id}
              elevation={1}
              className="flex items-start justify-between gap-[var(--ps-space-3)] border-b border-[color:var(--ps-semantic-border-default)] px-[var(--ps-space-4)] py-[var(--ps-space-3)]"
              role="status"
            >
              <div>
                {banner.title ? (
                  <Text variant="body-sm" className="font-medium">
                    {banner.title}
                  </Text>
                ) : null}
                <Text variant="helper" color="muted">
                  {banner.message}
                </Text>
              </div>
              {banner.dismissible !== false ? (
                <IconButton
                  icon="x"
                  aria-label="Cerrar"
                  size="sm"
                  onClick={() => dismiss(banner.id)}
                />
              ) : null}
            </Surface>
          ))}
        </div>
      ) : null}

      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+4.5rem)] z-[var(--ps-z-toast)] flex flex-col items-center gap-2 px-[var(--ps-space-4)]"
      >
        {toasts.map((toast) => (
          <Surface
            key={toast.id}
            elevation={3}
            className="pointer-events-auto w-full max-w-md px-[var(--ps-space-4)] py-[var(--ps-space-3)] ps-overlay-transition"
            role="status"
          >
            <div className="flex items-start justify-between gap-[var(--ps-space-2)]">
              <div>
                {toast.title ? (
                  <Text variant="body-sm" className="font-medium">
                    {toast.title}
                  </Text>
                ) : null}
                <Text variant="helper" color="muted">
                  {toast.message}
                </Text>
              </div>
              <IconButton
                icon="x"
                aria-label="Cerrar"
                size="sm"
                onClick={() => dismiss(toast.id)}
              />
            </div>
            {toast.action ? (
              <Button variant="ghost" size="sm" onClick={toast.action.onClick}>
                {toast.action.label}
              </Button>
            ) : null}
          </Surface>
        ))}
      </div>
    </>
  );
}
