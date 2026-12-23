import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { Sheet } from ".";
import { Button } from "../../actions/Button";
describe("Sheet", () => {
  it("is a labelled modal dialog that traps focus and closes on Escape", async () => {
    const close = vi.fn();
    render(<Sheet open title="Take payment" onClose={close} actions={<Button label="Send M-Pesa prompt" />}><p>Body</p></Sheet>);
    const d = screen.getByRole("dialog", { name: "Take payment" });
    expect(d).toHaveAttribute("aria-modal", "true");
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
    await userEvent.tab(); expect(screen.getByRole("button", { name: "Send M-Pesa prompt" })).toHaveFocus();
    await userEvent.tab(); expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    expect(close).toHaveBeenCalledTimes(1);
  });
  it("blocks closing while a prompt is pending, and says why", async () => {
    const close = vi.fn();
    render(<Sheet open title="Take payment" onClose={close} closeBlockedReason="The M-Pesa prompt is still open."><p>Body</p></Sheet>);
    expect(screen.getByRole("button", { name: "Close" })).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("The M-Pesa prompt is still open.");
    await userEvent.keyboard("{Escape}");
    expect(close).not.toHaveBeenCalled();
  });
  it("has no axe violations", async () => {
    const { container } = render(<Sheet open title="Take payment" onClose={() => {}}><p>Body</p></Sheet>);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
