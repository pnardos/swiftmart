import { cx } from "../../../internal/cx";
import { formatMoney } from "./formatMoney";
import "./Money.css";

export type MoneySize = "small" | "body" | "row" | "amount";

export interface MoneyProps {
  /** Amount in cents (integer). Negative for refunds; Figma tone=negative follows from the sign. */
  cents: number;
  /** Figma: size. small (14), body (16), row (20, list and line totals), amount (32, the total to pay). */
  size?: MoneySize;
  /** Figma: showNote. Adds "incl. VAT 16%" under a total. */
  showNote?: boolean;
  className?: string;
}

/** Splits "KES 1,340.00" so the currency and cents can be set small. The text read out stays the same. */
function LargeAmount({ text }: { text: string }) {
  const start = text.search(/\d/);
  const dot = text.lastIndexOf(".");
  return <><span className="sm-money__minor">{text.slice(0, start)}</span>{text.slice(start, dot)}<span className="sm-money__minor">{text.slice(dot)}</span></>;
}

/** Commerce/Money. Every amount on screen goes through this, so format and tabular figures never drift. */
export function Money({ cents, size = "body", showNote = false, className }: MoneyProps) {
  const text = formatMoney(cents);
  return (
    <span className={cx("sm-money", `sm-money--${size}`, cents < 0 && "sm-money--negative", className)}>
      <span className="sm-money__value">{size === "amount" ? <LargeAmount text={text} /> : text}</span>
      {showNote && <span className="sm-money__note">incl. VAT 16%</span>}
    </span>
  );
}
