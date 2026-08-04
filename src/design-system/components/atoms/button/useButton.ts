import { useCallback, useMemo } from "react";

export interface UseButtonOptions {
  disabled?: boolean | undefined;
  loading?: boolean | undefined;
  onClick?: ((event: React.MouseEvent<HTMLElement>) => void) | undefined;
}

export function useButton({ disabled, loading, onClick }: UseButtonOptions) {
  const isDisabled = Boolean(disabled) || Boolean(loading);

  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      if (isDisabled) {
        event.preventDefault();
        return;
      }
      onClick?.(event);
    },
    [isDisabled, onClick]
  );

  return useMemo(
    () => ({
      isDisabled,
      handleClick,
      ariaProps: {
        "aria-busy": loading ? true : undefined,
        "aria-disabled": isDisabled ? true : undefined,
        disabled: isDisabled,
      },
    }),
    [isDisabled, loading, handleClick]
  );
}
