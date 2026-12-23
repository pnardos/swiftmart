import { forwardRef, useId, type InputHTMLAttributes } from "react";
import { AlertCircle } from "lucide-react";
import { cx } from "../../../internal/cx";
import "../../../internal/focus.css";
import "./TextField.css";

export type TextFieldType = "text" | "phone";

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  /** Noun, no colon: "Phone number". */
  label: string;
  /** Figma: type. phone adds the +254 prefix and a numeric keyboard. */
  type?: TextFieldType;
  /** Format or why: "The 9 digits after +254". Hidden while an error shows. */
  helper?: string;
  /** Figma: state=error. What to fix: "Enter 9 digits after +254, e.g. 712 345 678". */
  error?: string;
}

/** Inputs/Text field. Single line with label and helper. Not for till amounts (Amount keypad) or long text (Textarea). */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, type = "text", helper, error, disabled, className, id, ...rest }, ref,
) {
  const auto = useId(); const inputId = id ?? auto; const msgId = `${inputId}-msg`;
  const message = error ?? helper;
  return (
    <div className={cx("sm-field", error && "sm-field--error", disabled && "sm-field--disabled", className)}>
      <label className="sm-field__label" htmlFor={inputId}>{label}</label>
      <div className="sm-field__control">
        {type === "phone" && <span className="sm-field__prefix" aria-hidden="true">+254</span>}
        <input
          {...rest}
          ref={ref}
          id={inputId}
          className="sm-field__input sm-focusable"
          type={type === "phone" ? "tel" : "text"}
          inputMode={type === "phone" ? "numeric" : rest.inputMode}
          autoComplete={type === "phone" ? "tel-national" : rest.autoComplete}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? msgId : undefined}
        />
      </div>
      {message && (
        <p id={msgId} className="sm-field__msg">
          {error && <AlertCircle className="sm-field__icon" aria-hidden="true" strokeWidth={1.5} />}
          {message}
        </p>
      )}
    </div>
  );
});
