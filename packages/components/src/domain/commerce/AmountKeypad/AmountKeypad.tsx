import { type KeyboardEvent } from "react";
import { Delete } from "lucide-react";
import { Money, formatMoney } from "../Money";
import { cx } from "../../../internal/cx";
import { quickTender } from "./quickTender";
import "../../../internal/focus.css";
import "../../../internal/keypad.css";
import "./AmountKeypad.css";

export type AmountKeypadMode = "cash_tender" | "refund_amount";

export interface AmountKeypadProps {
  /** Figma: mode. */
  mode: AmountKeypadMode;
  /** Current amount in integer cents (controlled). Keys enter whole shillings. */
  cents: number;
  onChange: (cents: number) => void;
  /** cash_tender: what the shopper still owes, so the pad shows change or what's short. */
  balanceDueCents?: number;
  /** refund_amount: the most that can be refunded (what was paid on this sale). */
  maxCents?: number;
}

const MAX_DIGITS = 7; // KES 9,999,999: more is a typo at a grocery till

/** Commerce/Amount keypad. Cash tendered and refund amounts; the pad does the sums so the cashier never does. */
export function AmountKeypad({ mode, cents, onChange, balanceDueCents = 0, maxCents }: AmountKeypadProps) {
  const shillings = Math.floor(cents / 100);
  const set = (sh: number) => onChange(sh * 100);
  const type = (d: string) => {
    const next = `${shillings || ""}${d}`.replace(/^0+/, "");
    if (next.length <= MAX_DIGITS) set(Number(next || 0));
  };
  const back = () => set(Math.floor(shillings / 10));
  const onKey = (e: KeyboardEvent) => {
    if (/^\d$/.test(e.key)) { e.preventDefault(); type(e.key); }
    else if (e.key === "Backspace") { e.preventDefault(); back(); }
  };

  let line: string; let tone: "ok" | "short" | "over" = "ok";
  if (mode === "cash_tender") {
    const diff = cents - balanceDueCents;
    line = diff >= 0 ? `Balance due ${formatMoney(balanceDueCents)} · change ${formatMoney(diff)}` : `Short by ${formatMoney(-diff)}`;
    if (diff < 0) tone = "short";
  } else {
    const over = maxCents !== undefined && cents > maxCents;
    line = maxCents === undefined ? "Refund amount" : over ? `More than was paid. Up to ${formatMoney(maxCents)}.` : `Up to ${formatMoney(maxCents)}`;
    if (over) tone = "over";
  }
  const quick = mode === "cash_tender"
    ? [{ label: "Exact", c: balanceDueCents }, ...quickTender(balanceDueCents).map((c) => ({ label: formatMoney(c).replace("KES ", "").replace(/\.00$/, ""), c }))]
    : maxCents !== undefined ? [{ label: "Full amount", c: maxCents }] : [];

  return (
    <div className="sm-amount" role="group" aria-label={mode === "cash_tender" ? "Cash received" : "Refund amount"} onKeyDown={onKey}>
      <p className="sm-amount__label">{mode === "cash_tender" ? "Cash received" : "Refund amount"}</p>
      <Money cents={cents} size="amount" className="sm-amount__value" />
      <p className={cx("sm-amount__line", tone !== "ok" && "sm-amount__line--warn")} aria-live="polite">{line}</p>
      {quick.length > 0 && (
        <div className="sm-amount__quick">
          {quick.map((q) => (
            <button key={q.label} type="button" className="sm-key sm-focusable" onClick={() => onChange(q.c)}
              aria-label={q.label === "Exact" || q.label === "Full amount" ? `${q.label}, ${formatMoney(q.c)}` : formatMoney(q.c)}>{q.label}</button>
          ))}
        </div>
      )}
      <div className="sm-keys">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "00", "0"].map((d) => (
          <button key={d} type="button" className="sm-key sm-focusable" onClick={() => type(d)}
            aria-label={d === "00" ? "Double zero" : undefined}>{d}</button>
        ))}
        <button type="button" className="sm-key sm-key--quiet sm-focusable" aria-label="Delete last digit" disabled={!shillings} onClick={back}>
          <Delete aria-hidden="true" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
