import { useEffect, useState, type KeyboardEvent } from "react";
import { Delete } from "lucide-react";
import { cx } from "../../../internal/cx";
import "../../../internal/focus.css";
import "../../../internal/keypad.css";
import "../../../internal/a11y.css";
import "./PinPad.css";

export interface PinPadProps {
  /** "Enter your PIN" or "Manager PIN to approve". */
  title: string;
  /** Who and where: "Sarah K. · Nairobi CBD till 2". */
  subtitle?: string;
  /** Called with the 4 digits once complete. The pad clears itself; the caller checks the PIN. */
  onComplete: (pin: string) => void;
  /** Figma: state=error. Tries left after a wrong PIN (from the server). */
  triesLeft?: number;
  /** Figma: state=locked. Why and until when: "Locked after 3 wrong tries. Ask a manager, or try again at 21:45." */
  lockedMessage?: string;
  length?: number;
}

/** Inputs/PIN pad. Staff sign-in and manager approval. Digits are never shown; hardware number keys work. */
export function PinPad({ title, subtitle, onComplete, triesLeft, lockedMessage, length = 4 }: PinPadProps) {
  const [pin, setPin] = useState("");
  const locked = Boolean(lockedMessage);
  useEffect(() => {
    if (pin.length === length) { onComplete(pin); setPin(""); }
  }, [pin, length, onComplete]);
  useEffect(() => { if (locked) setPin(""); }, [locked]);
  const press = (d: string) => !locked && setPin((p) => (p.length < length ? p + d : p));
  const back = () => setPin((p) => p.slice(0, -1));
  const onKey = (e: KeyboardEvent) => {
    if (/^\d$/.test(e.key)) { e.preventDefault(); press(e.key); }
    else if (e.key === "Backspace") { e.preventDefault(); back(); }
  };
  const status = locked ? lockedMessage
    : triesLeft !== undefined ? `Wrong PIN. ${triesLeft} ${triesLeft === 1 ? "try" : "tries"} left.`
    : "";
  return (
    <div className={cx("sm-pin", triesLeft !== undefined && !locked && "sm-pin--error", locked && "sm-pin--locked")} role="group" aria-label={title} onKeyDown={onKey}>
      <p className="sm-pin__title">{title}</p>
      {subtitle && <p className="sm-pin__subtitle">{subtitle}</p>}
      <div className="sm-pin__dots" aria-hidden="true">
        {Array.from({ length }, (_, i) => <span key={i} className={cx("sm-pin__dot", i < pin.length && "sm-pin__dot--on")} />)}
      </div>
      <span className="sm-visually-hidden" aria-live="polite">{`${pin.length} of ${length} digits entered`}</span>
      <p className="sm-pin__status" role={status ? "alert" : undefined}>{status}</p>
      <div className="sm-keys">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <button key={d} type="button" className="sm-key sm-focusable" disabled={locked} onClick={() => press(d)}>{d}</button>
        ))}
        <span />
        <button type="button" className="sm-key sm-focusable" disabled={locked} onClick={() => press("0")}>0</button>
        <button type="button" className="sm-key sm-key--quiet sm-focusable" disabled={locked || !pin} aria-label="Delete last digit" onClick={back}>
          <Delete aria-hidden="true" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
