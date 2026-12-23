import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from ".";

/** Every action at the till and in the store. Story names match the Figma variants. */
const meta = {
  title: "Core/Actions/Button",
  component: Button,
  args: { label: "Save product", variant: "primary" },
  parameters: { design: { type: "figma", url: "https://www.figma.com/design/uyXn4k9bG40tkYkuXdnggf?node-id=102-514" } },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Primary: Story = { args: { variant: "primary", label: "Save product" } };
/** Mango. Only for the action that moves money. */
export const Pay: Story = { args: { variant: "pay", size: "lg", label: "Take payment" } };
export const Subtle: Story = { args: { variant: "subtle", label: "Decline" } };
export const QuietDanger: Story = { args: { variant: "quiet-danger", label: "Remove from sale" } };
export const Sizes: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "var(--sm-space-3)", alignItems: "center" }}>
      {(["sm", "md", "lg"] as const).map((s) => <Button key={s} size={s} label={`Size ${s}`} />)}
    </div>
  ),
};
export const Secondary: Story = { args: { variant: "secondary", label: "Hold sale" } };
export const Danger: Story = { args: { variant: "danger", label: "Refund KES 65.00" } };
export const Ghost: Story = { args: { variant: "ghost", label: "Add note" } };
export const Disabled: Story = { args: { disabled: true, label: "Finish sale" } };
export const Loading: Story = { args: { loading: true, label: "Sending…" } };
export const FullWidth: Story = { args: { variant: "pay", fullWidth: true, label: "Send M-Pesa prompt" } };
/** +40% text, the length rule from the content system's localisation section. */
export const LongText: Story = { args: { label: "Send the M-Pesa prompt to the shopper's phone again" } };
export const AllVariants: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "var(--sm-space-3)", justifyItems: "start" }}>
      {(["primary", "pay", "secondary", "subtle", "danger", "quiet-danger", "ghost"] as const).map((v) => (
        <div key={v} style={{ display: "flex", gap: "var(--sm-space-3)" }}>
          <Button variant={v} label={v} />
          <Button variant={v} label={v + " disabled"} disabled />
          <Button variant={v} label="Sending…" loading />
        </div>
      ))}
    </div>
  ),
};
