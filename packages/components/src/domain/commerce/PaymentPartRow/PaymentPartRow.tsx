import { useEffect, useRef, useState } from "react";
import { Smartphone, Banknote, CreditCard } from "lucide-react";
import { Button } from "../../../core/actions/Button";
import { StatusBadge } from "../../../core/feedback/StatusBadge";
import { Money } from "../Money";
import { cx } from "../../../internal/cx";
import "../../../internal/a11y.css";
import { ACTION_LABEL, WAIT_FOR_OTHER_PROMPT, METHOD_LABEL, METHOD_STATES, STATE_BADGE, detailText, type PaymentMethod, type PaymentPartState } from "./paymentPartCopy";
import "./PaymentPartRow.css";

const ICON = { mpesa: Smartphone, cash: Banknote, card: CreditCard } as const;
const ACTIVE: PaymentPartState[] = ["draft", "prompt_sent", "checking", "failed"];

export interface PaymentPartRowProps {
  /** Figma: method. */
  method: PaymentMethod;
  /** Figma: state. Follows the Payment part state machine; cash has no prompt_sent or checking. */
  state: PaymentPartState;
  /** Amount of this part in cents. */
  cents: number;
  /** Shopper's phone for M-Pesa; shown masked. */
  phone?: string;
  /** Confirmation code (M-Pesa) or approval code (card). Required when confirmed. */
  code?: string;
  /** Why it failed, in plain words: "Shopper cancelled the prompt". */
  reason?: string;
  /** Seconds left on the prompt (prompt_sent). */
  secondsLeft?: number;
  /** draft → send the prompt (M-Pesa/card) or confirm cash. */
  onSend?: () => void;
  /** checking → ask the provider again. */
  onCheckStatus?: () => void;
  /** failed → try again. */
  onRetry?: () => void;
  /** True while another M-Pesa part of the same sale is prompt_sent or checking: Send is withheld. */
  anotherPromptPending?: boolean;
  className?: string;
}

/** Commerce/Payment part row. One way the shopper pays part of a sale. A sent prompt has no buttons: it can't be cancelled (agreed 2026-12-23). The state change is announced in a live region. */
export function PaymentPartRow(props: PaymentPartRowProps) {
  const { method, state, cents, onSend, onCheckStatus, onRetry, anotherPromptPending, className } = props;
  if (!METHOD_STATES[method].includes(state)) {
    throw new Error(`PaymentPartRow: ${method} has no "${state}" state`);
  }
  if (state === "confirmed" && method !== "cash" && !props.code) {
    // Honest by design: a confirmed non-cash part must show its code (content system: Certain).
    console.warn("PaymentPartRow: confirmed without a code");
  }
  const Icon = ICON[method];
  const badge = STATE_BADGE[state];
  const detail = detailText(props);

  // Announce only on state change (not every countdown tick).
  const [announce, setAnnounce] = useState("");
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setAnnounce(`${METHOD_LABEL[method]}: ${badge.label}. ${detailText({ ...props, secondsLeft: undefined })}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  let action = null;
  if (state === "draft" && !anotherPromptPending) {
    action = <Button variant="pay" label={ACTION_LABEL.send[method]} onClick={onSend} />;
  } else if (state === "checking") {
    action = <Button variant="secondary" label={ACTION_LABEL.checkStatus} onClick={onCheckStatus} />;
  } else if (state === "failed") {
    action = <Button variant="secondary" label={ACTION_LABEL.retry} onClick={onRetry} />;
  }

  return (
    <div className={cx("sm-ppr", ACTIVE.includes(state) ? "sm-ppr--active" : "sm-ppr--settled", `sm-ppr--${state}`, className)}>
      <Icon className="sm-ppr__icon" aria-hidden="true" strokeWidth={1.5} />
      <div className="sm-ppr__main">
        <div className="sm-ppr__head">
          <span className="sm-ppr__method">{METHOD_LABEL[method]}</span>
          <StatusBadge status={badge.status} label={badge.label} />
        </div>
        <p className="sm-ppr__detail">{detail}</p>
        {state === "draft" && anotherPromptPending && (
          <p className="sm-ppr__detail">{WAIT_FOR_OTHER_PROMPT}</p>
        )}
        {action && <div className="sm-ppr__action">{action}</div>}
      </div>
      <Money cents={state === "reversed" ? -Math.abs(cents) : cents} size="row" className="sm-ppr__amount" />
      <span className="sm-visually-hidden" aria-live="polite">{announce}</span>
    </div>
  );
}
