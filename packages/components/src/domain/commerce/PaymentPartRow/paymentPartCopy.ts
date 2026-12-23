/** Words for each Payment part state, from the content system (design-work/system/2026-12-22-content-system.md).
 *  Kept apart from the component so copy can be reviewed and translated without touching layout. */
import type { Status } from "../../../core/feedback/StatusBadge";

export type PaymentMethod = "mpesa" | "cash" | "card";
export type PaymentPartState = "draft" | "prompt_sent" | "checking" | "confirmed" | "failed" | "cancelled" | "reversed";

export const METHOD_LABEL: Record<PaymentMethod, string> = { mpesa: "M-Pesa", cash: "Cash", card: "Card" };

/** Which states each method can be in (Figma excludes prompt_sent and checking for cash). */
export const METHOD_STATES: Record<PaymentMethod, PaymentPartState[]> = {
  mpesa: ["draft", "prompt_sent", "checking", "confirmed", "failed", "cancelled", "reversed"],
  card: ["draft", "prompt_sent", "checking", "confirmed", "failed", "cancelled", "reversed"],
  cash: ["draft", "confirmed", "cancelled", "reversed"],
};

export const STATE_BADGE: Record<PaymentPartState, { status: Status; label: string }> = {
  draft: { status: "neutral", label: "Not sent" },
  prompt_sent: { status: "pending", label: "Prompt sent" },
  checking: { status: "pending", label: "Checking" },
  confirmed: { status: "success", label: "Paid" },
  failed: { status: "danger", label: "Not paid" },
  cancelled: { status: "neutral", label: "Cancelled" },
  reversed: { status: "neutral", label: "Reversed" },
};

export function maskPhone(phone: string): string {
  const d = phone.replace(/\D/g, "").replace(/^254/, "0");
  return d.length === 10 ? `${d.slice(0, 4)} *** ${d.slice(7)}` : "phone number";
}

export function mmss(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export interface DetailInput {
  method: PaymentMethod; state: PaymentPartState; phone?: string; code?: string; reason?: string; secondsLeft?: number;
}

/** The one line under the method name. Money state first, then what to do (content system, section 2). */
export function detailText({ method, state, phone, code, reason, secondsLeft }: DetailInput): string {
  const who = phone ? maskPhone(phone) : "";
  switch (state) {
    case "draft":
      return method === "mpesa" ? (who ? `Prompt goes to ${who}` : "Add the shopper's phone number") : method === "card" ? "Ready for the card terminal" : "Count the cash, then confirm";
    case "prompt_sent":
      return method === "card"
        ? "Waiting for the card terminal. Don't charge again."
        : `Waiting for the shopper's PIN${secondsLeft !== undefined ? ` · ${mmss(secondsLeft)} left` : ""}. Don't send another prompt.`;
    case "checking":
      return method === "card" ? "The terminal hasn't answered yet. Don't charge again." : "M-Pesa hasn't answered yet. Don't send another prompt.";
    case "confirmed":
      return method === "mpesa" ? `M-Pesa code ${code ?? "[missing]"}` : method === "card" ? `Approval code ${code ?? "[missing]"}` : "Cash received";
    case "failed":
      return `${reason ?? "No reason given"}. Nothing was taken from the shopper.`;
    case "cancelled":
      return "No money was taken.";
    case "reversed":
      return method === "cash" ? "Cash returned to the shopper." : `Money returned${who ? ` to ${who}` : ""}.`;
  }
}

export const ACTION_LABEL = {
  send: { mpesa: "Send M-Pesa prompt", card: "Charge card", cash: "Confirm cash" } as Record<PaymentMethod, string>,
  checkStatus: "Check status",
  retry: "Try again",
};
export const WAIT_FOR_OTHER_PROMPT = "Wait for the other M-Pesa prompt to finish.";
