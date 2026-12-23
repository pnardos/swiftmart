import { cx } from "../../../internal/cx";
import "./StatusBadge.css";

export type Status = "success" | "pending" | "danger" | "info" | "neutral";

export interface StatusBadgeProps {
  /** Figma: status. */
  status: Status;
  /** Figma: label. Always the state in lexicon words ("Paid", "Checking", "Not paid"), so colour is never the only cue. */
  label: string;
  className?: string;
}

/** Feedback/Status badge. Sale, Payment part and Refund states. A dot plus a word. Not a button. */
export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  return (
    <span className={cx("sm-badge", `sm-badge--${status}`, className)}>
      <span className="sm-badge__dot" aria-hidden="true" />
      {label}
    </span>
  );
}
