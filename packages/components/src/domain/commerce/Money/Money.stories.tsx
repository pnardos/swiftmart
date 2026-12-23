import type { Meta, StoryObj } from "@storybook/react-vite";
import { Money } from ".";
const meta = { title: "Domain/Commerce/Money", component: Money, args: { cents: 134000, size: "body" },
  parameters: { design: { type: "figma", url: "https://www.figma.com/design/uyXn4k9bG40tkYkuXdnggf?node-id=15-187" } } } satisfies Meta<typeof Money>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {};
export const Small: Story = { args: { size: "small", cents: 6500 } };
export const Body: Story = { args: { size: "body" } };
export const Row: Story = { args: { size: "row", cents: 18500 } };
export const Amount: Story = { args: { size: "amount", cents: 134000, showNote: true } };
export const Negative: Story = { args: { size: "row", cents: -18500 } };
/** Long amounts: a back-office day total. */
export const LongText: Story = { args: { size: "amount", cents: 1234567890 } };
