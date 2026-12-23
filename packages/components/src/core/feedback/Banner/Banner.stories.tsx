import type { Meta, StoryObj } from "@storybook/react-vite";
import { Banner } from ".";
import { Button } from "../../actions/Button";
const meta = { title: "Core/Feedback/Banner", component: Banner,
  args: { tone: "info", title: "You're offline", children: "Sales still work and are sent when the connection is back." },
  parameters: { design: { type: "figma", url: "https://www.figma.com/design/uyXn4k9bG40tkYkuXdnggf?node-id=102-1130" } } } satisfies Meta<typeof Banner>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {};
export const Info: Story = {};
export const Pending: Story = { args: { tone: "pending", title: "Invoice pending", children: "eTIMS is slow. Receipts will be sent when KRA confirms." } };
export const Danger: Story = { args: { tone: "danger", title: "Printer not found", children: "Send the receipt by SMS or try the printer again.", action: <Button variant="ghost" label="Try again" /> } };
export const Success: Story = { args: { tone: "success", title: "Back online", children: "3 sales were sent." } };
export const LongText: Story = { args: { tone: "pending", title: "Invoice pending for 4 sales", children: "eTIMS is answering slowly today. Receipts for these sales will be sent to the shoppers when KRA confirms them; you can keep selling." } };
