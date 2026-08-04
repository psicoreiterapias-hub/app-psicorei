import { useCallback } from "react";

export interface UseChipOptions {
  selected?: boolean | undefined;
  disabled?: boolean | undefined;
  interactive?: boolean | undefined;
  onToggle?: ((selected: boolean) => void) | undefined;
}

export function useChip({
  selected = false,
  disabled = false,
  interactive = true,
  onToggle,
}: UseChipOptions) {
  const handleClick = useCallback(() => {
    if (disabled || !interactive) return;
    onToggle?.(!selected);
  }, [disabled, interactive, onToggle, selected]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (disabled || !interactive) return;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        onToggle?.(!selected);
      }
    },
    [disabled, interactive, onToggle, selected]
  );

  return {
    handleClick,
    handleKeyDown,
    role: interactive ? ("button" as const) : undefined,
    ariaPressed: interactive ? selected : undefined,
    tabIndex: interactive && !disabled ? 0 : undefined,
  };
}
