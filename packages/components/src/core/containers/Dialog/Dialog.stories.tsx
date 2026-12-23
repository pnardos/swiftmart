import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Dialog } from ".";
const meta = { title: "Core/Containers/Dialog", component: Dialog,
  args: { open: true, tone: "default", title: "Hold this sale?", body: "The basket is saved and you can start a new sale. Find it under Held sales.", dismissLabel: "Keep sale", confirmLabel: "Hold sale", onConfirm: fn(), onDismiss: fn() },
  parameters: { layout: "fullscreen", design: { type: "figma", url: "https://www.figma.com/design/uyXn4k9bG40tkYkuXdnggf?node-id=108-766" } } } satisfies Meta<typeof Dialog>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {};
export const Default: Story = { name: "default" };
export const Danger: Story = { name: "danger", args: { tone: "danger", title: "Void this sale?", body: "All 5 items are removed and no money is taken.", dismissLabel: "Keep sale", confirmLabel: "Void sale" } };
export const LongText: Story = { args: { tone: "danger", title: "Refund the whole sale to the shopper's M-Pesa?", body: "KES 1,340.00 goes back to 0712 *** 678 and all 5 items return to stock at Nairobi CBD. A manager must approve, and this can't be undone.", confirmLabel: "Refund KES 1,340.00", dismissLabel: "Keep sale" } };
