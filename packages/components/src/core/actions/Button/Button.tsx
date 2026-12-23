import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cx } from "../../../internal/cx";
import "../../../internal/focus.css";
import "./Button.css";

export type ButtonVariant = "primary" | "pay" | "secondary" | "subtle" | "danger" | "quiet-danger" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** Figma: label. Verb + object, with the amount for money actions ("Refund KES 65.00"). */
  label: string;
  /** Figma: tone. pay is mango and only for the action that moves money. One primary or pay per screen; danger for voids and refunds. */
  variant?: ButtonVariant;
  /** Figma: size. sm 48, md 56, lg 64 px high. */
  size?: ButtonSize;
  /** Figma: state=loading. Sets aria-busy; pass the in-progress label, e.g. "Sending…". */
  loading?: boolean;
  /** Stretch to the container width (sheet and action bar buttons). */
  fullWidth?: boolean;
}

/** Actions/Button. Every action at the till and in the store. Not for navigation (use Link). */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { label, variant = "primary", size = "sm", loading = false, fullWidth = false, disabled, className, type = "button", onClick, ...rest },
  ref,
) {
  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      className={cx("sm-button", `sm-button--${variant}`, size !== "sm" && `sm-button--${size}`, fullWidth && "sm-button--full", loading && "sm-button--loading", "sm-focusable", className)}
      disabled={disabled}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      // While loading the button stays focusable (so screen readers hear "busy") but ignores presses.
      onClick={loading ? undefined : onClick}
    >
      {loading && <span className="sm-button__spinner" aria-hidden="true" />}
      <span>{label}</span>
    </button>
  );
});
