import { forwardRef } from "react";

import { cn } from "../../../utilities/cn";
import { Icon } from "../icon";
import { type ChipVariants, chipVariants } from "./chip.variants";
import { useChip } from "./useChip";

export interface ChipProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onToggle">, ChipVariants {
  interactive?: boolean;
  dismissible?: boolean;
  onToggle?: (selected: boolean) => void;
  onDismiss?: () => void;
}

export const Chip = forwardRef<HTMLDivElement, ChipProps>(
  (
    {
      className,
      selected = false,
      size,
      disabled = false,
      interactive = true,
      dismissible = false,
      onToggle,
      onDismiss,
      children,
      ...props
    },
    ref
  ) => {
    const chip = useChip({
      selected: selected ?? false,
      disabled: disabled ?? false,
      interactive,
      onToggle,
    });

    return (
      <div
        ref={ref}
        className={cn(chipVariants({ selected, size, disabled }), className)}
        role={chip.role}
        aria-pressed={chip.ariaPressed}
        tabIndex={chip.tabIndex}
        onClick={chip.handleClick}
        onKeyDown={chip.handleKeyDown}
        {...props}
      >
        {children}
        {dismissible ? (
          <button
            type="button"
            className="rounded-full p-0.5 hover:bg-[color:var(--ps-semantic-background-subtle)]"
            aria-label="Quitar"
            onClick={(e) => {
              e.stopPropagation();
              onDismiss?.();
            }}
          >
            <Icon name="x" size="xs" aria-hidden />
          </button>
        ) : null}
      </div>
    );
  }
);

Chip.displayName = "Chip";
