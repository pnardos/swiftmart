import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { PaymentPartRow } from ".";
const meta = { title: "Domain/Commerce/Payment part row", component: PaymentPartRow,
  args: { method: "mpesa", state: "draft", cents: 100000, phone: "0712345678" },
  parameters: { design: { type: "figma", url: "https://www.figma.com/design/uyXn4k9bG40tkYkuXdnggf?node-id=2-175" } } } satisfies Meta<typeof PaymentPartRow>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {};
export const MpesaDraft: Story = { name: "mpesa · draft" };
export const MpesaPromptSent: Story = { name: "mpesa · prompt_sent", args: { state: "prompt_sent", secondsLeft: 45 } };
export const MpesaChecking: Story = { name: "mpesa · checking", args: { state: "checking" } };
export const MpesaConfirmed: Story = { name: "mpesa · confirmed", args: { state: "confirmed", code: "SLK4H7Q2XP" } };
export const MpesaFailed: Story = { name: "mpesa · failed", args: { state: "failed", reason: "Shopper cancelled the prompt" } };
export const MpesaCancelled: Story = { name: "mpesa · cancelled", args: { state: "cancelled" } };
export const MpesaReversed: Story = { name: "mpesa · reversed", args: { state: "reversed", code: "SLK4H7Q2XP" } };
export const MpesaBlocked: Story = { name: "mpesa · draft, another prompt pending", args: { anotherPromptPending: true } };
export const CashDraft: Story = { name: "cash · draft", args: { method: "cash", cents: 34000 } };
export const CashConfirmed: Story = { name: "cash · confirmed", args: { method: "cash", state: "confirmed", cents: 34000 } };
export const CardPromptSent: Story = { name: "card · prompt_sent", args: { method: "card", state: "prompt_sent", cents: 50000 } };
export const CardConfirmed: Story = { name: "card · confirmed", args: { method: "card", state: "confirmed", cents: 50000, code: "084213" } };
export const LongText: Story = { args: { state: "failed", reason: "The shopper's M-Pesa account has a daily limit that this payment would go over" } };

/** The M-Pesa prompt pattern, clickable: send → prompt_sent → checking → confirmed. Watch the live region in the a11y panel. */
export const MpesaPromptFlow: Story = {
  render: (a) => {
    const [state, setState] = useState<"draft" | "prompt_sent" | "checking" | "confirmed">("draft");
    return (
      <div style={{ display: "grid", gap: "var(--sm-space-3)", maxWidth: "calc(var(--sm-space-16) * 7)" }}>
        <PaymentPartRow {...a} state={state} secondsLeft={45} code="SLK4H7Q2XP"
          onSend={() => { setState("prompt_sent"); setTimeout(() => setState("checking"), 1500); }}
          onCheckStatus={() => setState("confirmed")} />
      </div>
    );
  },
};
