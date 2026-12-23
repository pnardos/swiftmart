import { useId, useRef } from "react";
import { Button } from "../../actions/Button";
import { useFocusTrap } from "../../../internal/useFocusTrap";
import { cx } from "../../../internal/cx";
import "../../../internal/overlay.css";
import "./Dialog.css";

export type DialogTone = "default" | "danger";

export interface DialogProps {
  open: boolean;
  /** Figma: tone. danger only for destructive actions. */
  tone?: DialogTone;
  /** The question: "Void this sale?" */
  title: string;
  /** The effect, with numbers: "All 5 items are removed and no money is taken." */
  body: string;
  /** Says what happens: "Void sale". Never OK or Yes. */
  confirmLabel: string;
  /** Keeps things as they are: "Keep sale". Never Cancel alone or No. */
  dismissLabel: string;
  onConfirm: () => void;
  onDismiss: () => void;
}

/** Containers/Dialog. One question before an action that can't be undone. Focus starts on the safe choice. */
export function Dialog({ open, tone = "default", title, body, confirmLabel, dismissLabel, onConfirm, onDismiss }: DialogProps) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId(); const bodyId = useId();
  useFocusTrap(ref, open, onDismiss);
  if (!open) return null;
  return (
    <div className="sm-scrim sm-dialog-scrim">
      <div ref={ref} role={tone === "danger" ? "alertdialog" : "dialog"} aria-modal="true" aria-labelledby={titleId} aria-describedby={bodyId}
        className={cx("sm-dialog", `sm-dialog--${tone}`)}>
        <h2 id={titleId} className="sm-dialog__title">{title}</h2>
        <p id={bodyId} className="sm-dialog__body">{body}</p>
        <div className="sm-dialog__actions">
          {/* First focusable = the safe choice, so Enter never destroys by accident. */}
          <Button size="lg" variant="subtle" label={dismissLabel} onClick={onDismiss} />
          <Button size="lg" variant={tone === "danger" ? "danger" : "primary"} label={confirmLabel} onClick={onConfirm} />
        </div>
      </div>
    </div>
  );
}
