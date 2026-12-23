import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PinPad } from ".";
const meta = { title: "Core/Inputs/PIN pad", component: PinPad, args: { title: "Enter your PIN", subtitle: "Sarah K. · Nairobi CBD till 2", onComplete: fn() },
  parameters: { design: { type: "figma", url: "https://www.figma.com/design/uyXn4k9bG40tkYkuXdnggf?node-id=16-379" } } } satisfies Meta<typeof PinPad>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {};
export const Default: Story = {};
export const Error: Story = { args: { triesLeft: 2 } };
export const Locked: Story = { args: { lockedMessage: "Locked after 3 wrong tries. Ask a manager, or try again at 21:45." } };
export const ManagerApproval: Story = { args: { title: "Manager PIN to approve", subtitle: "Refund KES 185.00 on sale #1042" } };
export const LongText: Story = { args: { title: "Manager PIN to approve this refund", subtitle: "Refund KES 1,185.00 to 0712 *** 678 on sale #10427 at Mombasa Nyali till 3" } };
