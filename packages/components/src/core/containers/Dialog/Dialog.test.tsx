import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { Dialog } from ".";
const props = { open: true, title: "Void this sale?", body: "All 5 items are removed and no money is taken.", dismissLabel: "Keep sale", confirmLabel: "Void sale" };
describe("Dialog", () => {
  it("starts on the safe choice, so Enter never destroys by accident", async () => {
    const confirm = vi.fn(), dismiss = vi.fn();
    render(<Dialog {...props} tone="danger" onConfirm={confirm} onDismiss={dismiss} />);
    expect(screen.getByRole("alertdialog", { name: "Void this sale?" })).toHaveAccessibleDescription(props.body);
    expect(screen.getByRole("button", { name: "Keep sale" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(dismiss).toHaveBeenCalled(); expect(confirm).not.toHaveBeenCalled();
  });
  it("Escape dismisses", async () => {
    const dismiss = vi.fn();
    render(<Dialog {...props} onConfirm={() => {}} onDismiss={dismiss} />);
    await userEvent.keyboard("{Escape}");
    expect(dismiss).toHaveBeenCalled();
  });
  it("has no axe violations", async () => {
    const { container } = render(<Dialog {...props} tone="danger" onConfirm={() => {}} onDismiss={() => {}} />);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
