import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { AmountKeypad, type AmountKeypadProps } from ".";
const Controlled = (a: AmountKeypadProps) => { const [c, setC] = useState(a.cents); return <AmountKeypad {...a} cents={c} onChange={setC} />; };
const meta = { title: "Domain/Commerce/Amount keypad", component: AmountKeypad, render: (a) => <Controlled {...a} />,
  args: { mode: "cash_tender", cents: 150000, balanceDueCents: 134000, onChange: () => {} },
  parameters: { design: { type: "figma", url: "https://www.figma.com/design/uyXn4k9bG40tkYkuXdnggf?node-id=16-264" } } } satisfies Meta<typeof AmountKeypad>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {};
export const CashTender: Story = { name: "cash_tender" };
export const CashShort: Story = { name: "cash_tender · short", args: { cents: 100000 } };
export const RefundAmount: Story = { name: "refund_amount", args: { mode: "refund_amount", cents: 6500, maxCents: 18500, balanceDueCents: undefined } };
export const RefundTooMuch: Story = { name: "refund_amount · over", args: { mode: "refund_amount", cents: 20000, maxCents: 18500 } };
export const LongText: Story = { args: { cents: 999999900, balanceDueCents: 123456700 } };
