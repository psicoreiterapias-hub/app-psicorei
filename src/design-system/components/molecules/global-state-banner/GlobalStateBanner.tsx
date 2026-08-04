import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "../../../utilities/cn";
import { Button } from "../../atoms/button";
import { Icon, type IconName } from "../../atoms/icon";
import { Text } from "../../atoms/text";

export type GlobalStateVariant =
  "offline" | "error" | "session-expired" | "update-available" | "maintenance" | "info";

const variantConfig: Record<
  GlobalStateVariant,
  { icon: IconName; defaultTitle: string; defaultMessage: string }
> = {
  offline: {
    icon: "cloudOff",
    defaultTitle: "Sin conexión",
    defaultMessage: "Algunas funciones no están disponibles sin internet.",
  },
  error: {
    icon: "alertCircle",
    defaultTitle: "Algo no salió bien",
    defaultMessage: "Estamos teniendo un problema temporal. Inténtalo de nuevo.",
  },
  "session-expired": {
    icon: "info",
    defaultTitle: "Sesión finalizada",
    defaultMessage: "Por tu seguridad, vuelve a iniciar sesión para continuar.",
  },
  "update-available": {
    icon: "info",
    defaultTitle: "Actualización disponible",
    defaultMessage: "Hay una versión nueva de Psicorei lista para ti.",
  },
  maintenance: {
    icon: "settings",
    defaultTitle: "Mantenimiento programado",
    defaultMessage: "Volveremos pronto. Gracias por tu paciencia.",
  },
  info: {
    icon: "info",
    defaultTitle: "Aviso",
    defaultMessage: "",
  },
};

const bannerVariants = cva(
  "flex w-full items-start gap-[var(--ps-space-3)] border-b px-[var(--ps-space-4)] py-[var(--ps-space-3)]",
  {
    variants: {
      variant: {
        offline:
          "border-[color:var(--ps-semantic-border-default)] bg-[color:var(--ps-semantic-feedback-warningBg)]",
        error:
          "border-[color:var(--ps-semantic-border-default)] bg-[color:var(--ps-semantic-feedback-errorBg)]",
        "session-expired":
          "border-[color:var(--ps-semantic-border-default)] bg-[color:var(--ps-semantic-background-subtle)]",
        "update-available":
          "border-[color:var(--ps-semantic-border-default)] bg-[color:var(--ps-semantic-feedback-infoBg)]",
        maintenance:
          "border-[color:var(--ps-semantic-border-default)] bg-[color:var(--ps-semantic-background-subtle)]",
        info: "border-[color:var(--ps-semantic-border-default)] bg-[color:var(--ps-semantic-feedback-infoBg)]",
      },
    },
    defaultVariants: { variant: "info" },
  }
);

export interface GlobalStateBannerProps extends VariantProps<typeof bannerVariants> {
  variant: GlobalStateVariant;
  title?: string | undefined;
  message?: string | undefined;
  actionLabel?: string | undefined;
  onAction?: (() => void) | undefined;
  onDismiss?: (() => void) | undefined;
  className?: string | undefined;
}

export function GlobalStateBanner({
  variant,
  title,
  message,
  actionLabel,
  onAction,
  onDismiss,
  className,
}: GlobalStateBannerProps) {
  const config = variantConfig[variant];

  return (
    <div
      className={cn(bannerVariants({ variant }), className)}
      role={variant === "error" ? "alert" : "status"}
      aria-live={variant === "error" ? "assertive" : "polite"}
    >
      <Icon name={config.icon} size="sm" className="mt-0.5 shrink-0" aria-hidden />
      <div className="min-w-0 flex-1">
        <Text variant="body-sm" className="font-medium">
          {title ?? config.defaultTitle}
        </Text>
        <Text variant="helper" color="muted">
          {message ?? config.defaultMessage}
        </Text>
        {actionLabel && onAction ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={onAction}
            className="mt-1 h-auto px-0"
          >
            {actionLabel}
          </Button>
        ) : null}
      </div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          className="rounded-[var(--ps-radius-sm)] p-1 text-[color:var(--ps-semantic-text-muted)]"
          aria-label="Cerrar aviso"
        >
          <Icon name="x" size="xs" aria-hidden />
        </button>
      ) : null}
    </div>
  );
}
