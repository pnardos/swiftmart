import type { Meta, StoryObj } from "@storybook/react-vite";
import { TextField } from ".";
const meta = { title: "Core/Inputs/Text field", component: TextField, args: { label: "Customer name", helper: "As it appears on the receipt", defaultValue: "Wanjiku M." },
  parameters: { design: { type: "figma", url: "https://www.figma.com/design/uyXn4k9bG40tkYkuXdnggf?node-id=102-1094" } } } satisfies Meta<typeof TextField>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {};
export const Text: Story = { name: "text · default" };
export const Phone: Story = { name: "phone · default", args: { type: "phone", label: "Phone number", helper: "The 9 digits after +254, e.g. 712 345 678", defaultValue: "712 345 678" } };
export const Error: Story = { name: "phone · error", args: { type: "phone", label: "Phone number", error: "Enter 9 digits after +254, e.g. 712 345 678", defaultValue: "712 34" } };
export const Disabled: Story = { name: "text · disabled", args: { disabled: true } };
export const LongText: Story = { args: { label: "Name of the person collecting the order at the branch", helper: "We show this name to the rider so they hand the order to the right person." } };
