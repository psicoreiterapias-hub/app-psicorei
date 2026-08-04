import { Slot } from "@radix-ui/react-slot";
import { forwardRef } from "react";

import { cn } from "../../../utilities/cn";
import { Icon, type IconName } from "../icon";
import { Spinner } from "../spinner";
import { type ButtonVariants, buttonVariants } from "./button.variants";
import { useButton } from "./useButton";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, ButtonVariants {
  asChild?: boolean;
  loading?: boolean;
  iconLeft?: IconName;
  iconRight?: IconName;
  href?: string;
}

function ButtonContent({
  loading,
  iconLeft,
  iconRight,
  children,
}: {
  loading?: boolean | undefined;
  iconLeft?: IconName | undefined;
  iconRight?: IconName | undefined;
  children?: React.ReactNode;
}) {
  return (
    <>
      {loading ? <Spinner size="sm" className="absolute" aria-hidden /> : null}
      {iconLeft ? <Icon name={iconLeft} size="sm" aria-hidden /> : null}
      <span className={cn(loading && "opacity-0")}>{children}</span>
      {iconRight ? <Icon name={iconRight} size="sm" aria-hidden /> : null}
    </>
  );
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      fullWidth,
      loading = false,
      disabled,
      asChild = false,
      iconLeft,
      iconRight,
      href,
      onClick,
      children,
      type = "button",
      ...props
    },
    ref
  ) => {
    const { isDisabled, handleClick, ariaProps } = useButton({
      disabled,
      loading,
      onClick: onClick as React.MouseEventHandler<HTMLElement> | undefined,
    });

    const classes = cn(
      "relative",
      buttonVariants({ variant, size, fullWidth }),
      className
    );

    if (asChild) {
      return (
        <Slot
          ref={ref}
          className={classes}
          {...ariaProps}
          onClick={handleClick}
          {...props}
        >
          <ButtonContent loading={loading} iconLeft={iconLeft} iconRight={iconRight}>
            {children}
          </ButtonContent>
        </Slot>
      );
    }

    if (href) {
      return (
        <a
          ref={ref as never}
          href={isDisabled ? undefined : href}
          className={classes}
          {...ariaProps}
          onClick={handleClick}
          {...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        >
          <ButtonContent loading={loading} iconLeft={iconLeft} iconRight={iconRight}>
            {children}
          </ButtonContent>
        </a>
      );
    }

    return (
      <button
        ref={ref}
        type={type}
        className={classes}
        {...ariaProps}
        onClick={handleClick}
        {...props}
      >
        <ButtonContent loading={loading} iconLeft={iconLeft} iconRight={iconRight}>
          {children}
        </ButtonContent>
      </button>
    );
  }
);

Button.displayName = "Button";
