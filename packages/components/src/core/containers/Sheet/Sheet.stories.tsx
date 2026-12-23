import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Sheet } from ".";
import { Button } from "../../actions/Button";
import { PaymentPartRow } from "../../../domain/commerce/PaymentPartRow";
const meta = { title: "Core/Containers/Sheet", component: Sheet,
  args: { open: true, size: "half", title: "Take payment", onClose: fn(), children: <p>Content goes here</p>,
    actions: <><Button variant="secondary" label="Cancel" /><Button variant="pay" label="Send M-Pesa prompt" /></> },
  parameters: { layout: "fullscreen", design: { type: "figma", url: "https://www.figma.com/design/uyXn4k9bG40tkYkuXdnggf?node-id=108-772" } } } satisfies Meta<typeof Sheet>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {};
export const Half: Story = { name: "half" };
export const Full: Story = { name: "full", args: { size: "full" } };
export const PromptPending: Story = { name: "half · close blocked while prompt pending",
  args: { closeBlockedReason: "The M-Pesa prompt is still open on the shopper's phone. Wait for it or check its status.",
    children: <PaymentPartRow method="mpesa" state="prompt_sent" cents={134000} phone="0712345678" secondsLeft={45} />, actions: undefined } };
export const LongText: Story = { args: { title: "Take payment for the held sale from this morning", children: <p>{"Long content. ".repeat(60)}</p> } };
export const OpenAndClose: Story = {
  args: { open: false },
  render: (a) => { const [open, setOpen] = useState(false); return (<><Button label="Take payment" onClick={() => setOpen(true)} />
    <Sheet {...a} open={open} onClose={() => setOpen(false)} /></>); },
};
