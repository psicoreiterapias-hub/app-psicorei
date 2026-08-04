import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "../../../utilities/cn";
import { Button } from "../../atoms/button";
import { Icon, type IconName } from "../../atoms/icon";
import { Stack } from "../../atoms/stack";
import { Text } from "../../atoms/text";

const illustrationIconMap = {
  default: "heart",
  search: "search",
  history: "history",
  evaluations: "fileText",
  patients: "users",
  offline: "cloudOff",
  results: "checkCircle",
  data: "info",
} as const satisfies Record<string, IconName>;

export type EmptyStateIllustration = keyof typeof illustrationIconMap;

export interface EmptyStateAction {
  label: string;
  onClick: () => void;
  variant?: "primary" | "secondary" | "ghost";
}

export interface EmptyStateProps {
  illustration?: EmptyStateIllustration;
  title: string;
  description?: string | undefined;
  action?: EmptyStateAction | undefined;
  className?: string | undefined;
}

const emptyStateVariants = cva(
  "flex flex-col items-center justify-center text-center px-[var(--ps-space-6)] py-[var(--ps-space-10)]",
  {
    variants: {
      size: {
        default: "min-h-[length:var(--ps-grid-container-xs)]",
        compact: "min-h-[length:var(--ps-grid-container-sm)] py-[var(--ps-space-6)]",
      },
    },
    defaultVariants: { size: "default" },
  }
);

export type EmptyStateVariants = VariantProps<typeof emptyStateVariants>;

export function EmptyState({
  illustration = "default",
  title,
  description,
  action,
  className,
  size,
}: EmptyStateProps & EmptyStateVariants) {
  const iconName = illustrationIconMap[illustration];

  return (
    <div className={cn(emptyStateVariants({ size }), className)} role="status">
      <div
        aria-hidden
        className="mb-[var(--ps-space-4)] flex h-16 w-16 items-center justify-center rounded-[var(--ps-radius-full)] bg-[color:var(--ps-semantic-background-subtle)] text-[color:var(--ps-semantic-action-primary)]"
      >
        <Icon name={iconName} size="lg" />
      </div>
      <Stack
        gap="sm"
        className="max-w-[length:var(--ps-grid-container-xs)] items-center"
      >
        <Text variant="title" align="center">
          {title}
        </Text>
        {description ? (
          <Text variant="body-sm" color="muted" align="center">
            {description}
          </Text>
        ) : null}
        {action ? (
          <Button
            variant={action.variant ?? "primary"}
            onClick={action.onClick}
            className="mt-[var(--ps-space-2)]"
          >
            {action.label}
          </Button>
        ) : null}
      </Stack>
    </div>
  );
}

/** Preset empty states — visual only, no data fetching */
export const EMPTY_STATE_PRESETS = {
  noHistory: {
    illustration: "history" as const,
    title: "Aún no hay historial",
    description: "Cuando completes una evaluación, aparecerá aquí tu progreso.",
    actionLabel: "Comenzar evaluación",
  },
  noEvaluations: {
    illustration: "evaluations" as const,
    title: "Sin evaluaciones activas",
    description: "Tómate un momento para conocerte mejor. Solo toma unos minutos.",
    actionLabel: "Empezar ahora",
  },
  noResults: {
    illustration: "results" as const,
    title: "Sin resultados todavía",
    description: "Completa tu evaluación para ver tus insights de bienestar.",
    actionLabel: "Ir a evaluación",
  },
  offline: {
    illustration: "offline" as const,
    title: "Sin conexión",
    description: "Revisa tu internet e inténtalo de nuevo cuando estés en línea.",
    actionLabel: "Reintentar",
  },
  noData: {
    illustration: "data" as const,
    title: "Nada por aquí",
    description: "Todavía no hay información para mostrar en esta sección.",
    actionLabel: "Explorar",
  },
} as const;
