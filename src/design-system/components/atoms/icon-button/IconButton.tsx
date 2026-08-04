import { forwardRef } from "react";

import { cn } from "../../../utilities/cn";
import { useButton } from "../button/useButton";
import { Icon, type IconName } from "../icon";
import { type IconButtonVariants, iconButtonVariants } from "./icon-button.variants";

export interface IconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, IconButtonVariants {
  icon: IconName;
  "aria-label": string;
  loading?: boolean;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      className,
      variant,
      size,
      icon,
      loading,
      disabled,
      onClick,
      "aria-label": ariaLabel,
      ...props
    },
    ref
  ) => {
    const { handleClick, ariaProps } = useButton({
      disabled,
      loading,
      onClick: onClick as React.MouseEventHandler<HTMLElement> | undefined,
    });

    return (
      <button
        ref={ref}
        type="button"
        className={cn(iconButtonVariants({ variant, size }), className)}
        aria-label={ariaLabel}
        {...ariaProps}
        onClick={handleClick}
        {...props}
      >
        {loading ? (
          <Icon name="loader" size="sm" className="animate-spin" aria-hidden />
        ) : (
          <Icon name={icon} size="sm" aria-hidden />
        )}
      </button>
    );
  }
);

IconButton.displayName = "IconButton";
