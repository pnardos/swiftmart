import type { Meta, StoryObj } from "@storybook/react-vite";
import { StatusBadge } from ".";
const meta = { title: "Core/Feedback/Status badge", component: StatusBadge, args: { status: "success", label: "Paid" },
  parameters: { design: { type: "figma", url: "https://www.figma.com/design/uyXn4k9bG40tkYkuXdnggf?node-id=2-62" } } } satisfies Meta<typeof StatusBadge>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {};
export const Success: Story = { args: { status: "success", label: "Paid" } };
export const Pending: Story = { args: { status: "pending", label: "Checking" } };
export const Danger: Story = { args: { status: "danger", label: "Not paid" } };
export const Info: Story = { args: { status: "info", label: "Invoice pending" } };
export const Neutral: Story = { args: { status: "neutral", label: "Refunded" } };
export const LongText: Story = { args: { status: "pending", label: "Waiting for the card terminal" } };
