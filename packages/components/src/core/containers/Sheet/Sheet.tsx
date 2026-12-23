import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { useFocusTrap } from "../../../internal/useFocusTrap";
import { cx } from "../../../internal/cx";
import "../../../internal/overlay.css";
import "../../../internal/focus.css";
import "./Sheet.css";

export type SheetSize = "half" | "full";

export interface SheetProps {
  open: boolean;
  /** Figma: size. */
  size?: SheetSize;
  title: string;
  children: ReactNode;
  /** Buttons along the bottom, e.g. Cancel + Send M-Pesa prompt. */
  actions?: ReactNode;
  onClose: () => void;
  /** While an M-Pesa prompt is pending, closing is blocked and the sheet says why (Figma spec). */
  closeBlockedReason?: string;
}

/** Containers/Sheet. Slides up for payment, refund and approval; focus stays inside. Not for short confirmations (Dialog). */
export function Sheet({ open, size = "half", title, children, actions, onClose, closeBlockedReason }: SheetProps) {
  const ref = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(false);
  const titleId = useId();
  const blocked = Boolean(closeBlockedReason);
  useFocusTrap(ref, open, blocked ? undefined : onClose);
  // Long content needs a tab stop so a keyboard can scroll it. Short content must not add one.
  useEffect(() => {
    const el = bodyRef.current;
    if (open && el) setScrolls(el.scrollHeight > el.clientHeight);
  }, [open, children]);
  if (!open) return null;
  return (
    <div className="sm-scrim sm-sheet-scrim" onClick={(e) => { if (e.target === e.currentTarget && !blocked) onClose(); }}>
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} className={cx("sm-sheet", `sm-sheet--${size}`)}>
        <header className="sm-sheet__head">
          <h2 id={titleId} className="sm-sheet__title">{title}</h2>
          <button type="button" className="sm-sheet__close sm-focusable" aria-label="Close" onClick={onClose} disabled={blocked}>
            <X aria-hidden="true" strokeWidth={1.5} />
          </button>
        </header>
        {blocked && <p className="sm-sheet__blocked" role="status">{closeBlockedReason}</p>}
        <div ref={bodyRef} className="sm-sheet__body sm-focusable" {...(scrolls ? { role: "group", "aria-labelledby": titleId, tabIndex: 0 } : {})}>{children}</div>
        {actions && <footer className="sm-sheet__actions">{actions}</footer>}
      </div>
    </div>
  );
}
