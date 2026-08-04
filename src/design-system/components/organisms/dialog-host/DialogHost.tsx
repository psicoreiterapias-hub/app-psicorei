"use client";

import { OVERLAY_TRANSITION_CLASS } from "../../../motion/transitions";
import { useDialogContext } from "../../../providers/DialogProvider";
import { cn } from "../../../utilities/cn";
import { Button } from "../../atoms/button";
import { Stack } from "../../atoms/stack";
import { Text } from "../../atoms/text";

export function DialogHost() {
  const { queue, close } = useDialogContext();
  const active = queue[0];

  if (!active) {
    return null;
  }

  return (
    <div
      className={cn(
        "fixed inset-0 z-[var(--ps-z-modal)] flex items-end justify-center p-[var(--ps-space-4)] sm:items-center",
        OVERLAY_TRANSITION_CLASS
      )}
      role="presentation"
    >
      <button
        type="button"
        className="absolute inset-0 bg-[color:var(--ps-neutral-900)]/30"
        aria-label="Cerrar diálogo"
        onClick={() => close(active.id)}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`dialog-title-${active.id}`}
        className={cn(
          "relative w-full max-w-md rounded-[var(--ps-radius-lg)]",
          "bg-[color:var(--ps-semantic-surface-default)] p-[var(--ps-space-5)]",
          "shadow-[var(--ps-shadow-4)] ps-page-transition ps-page-transition--modal"
        )}
      >
        <Stack gap="sm">
          <Text id={`dialog-title-${active.id}`} variant="title">
            {active.title}
          </Text>
          {active.description ? (
            <Text variant="body-sm" color="muted">
              {active.description}
            </Text>
          ) : null}
          <div className="flex justify-end gap-[var(--ps-space-2)] pt-[var(--ps-space-2)]">
            {active.cancelLabel ? (
              <Button
                variant="ghost"
                onClick={() => {
                  active.onCancel?.();
                  close(active.id);
                }}
              >
                {active.cancelLabel}
              </Button>
            ) : null}
            <Button
              variant={active.variant === "danger" ? "secondary" : "primary"}
              onClick={() => {
                active.onConfirm?.();
                close(active.id);
              }}
            >
              {active.confirmLabel ?? "Confirmar"}
            </Button>
          </div>
        </Stack>
      </div>
    </div>
  );
}
