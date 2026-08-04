"use client";

import { cn } from "../../../utilities/cn";
import { Button } from "../../atoms/button";
import { Icon, type IconName } from "../../atoms/icon";
import { Surface } from "../../atoms/surface";
import { Text } from "../../atoms/text";

export interface PrivacyActionRowProps {
  icon?: IconName;
  title: string;
  description: string;
  actionLabel: string;
  onAction?: () => void;
  disabled?: boolean;
  variant?: "default" | "danger";
  className?: string;
}

export function PrivacyActionRow({
  icon = "shield",
  title,
  description,
  actionLabel,
  onAction,
  disabled = false,
  variant = "default",
  className,
}: PrivacyActionRowProps) {
  return (
    <Surface
      elevation={1}
      padding="sm"
      className={cn("space-y-[var(--ps-space-3)]", className)}
    >
      <div className="flex items-start gap-[var(--ps-space-3)]">
        <div
          aria-hidden
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-[var(--ps-radius-md)]",
            variant === "danger"
              ? "bg-[color:var(--ps-semantic-feedback-errorBg)] text-[color:var(--ps-semantic-feedback-errorText)]"
              : "bg-[color:var(--ps-semantic-background-subtle)] text-[color:var(--ps-semantic-action-primary)]"
          )}
        >
          <Icon name={icon} size="sm" />
        </div>
        <div className="min-w-0 flex-1">
          <Text variant="body-sm" className="font-medium">
            {title}
          </Text>
          <Text variant="helper" color="muted" className="mt-1">
            {description}
          </Text>
        </div>
      </div>
      <Button
        variant={variant === "danger" ? "danger" : "secondary"}
        size="sm"
        className="w-full"
        disabled={disabled}
        onClick={onAction}
      >
        {actionLabel}
      </Button>
    </Surface>
  );
}
