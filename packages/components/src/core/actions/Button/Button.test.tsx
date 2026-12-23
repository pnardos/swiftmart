import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { Button } from ".";

describe("Button", () => {
  it("uses the label as the accessible name and fires onClick", async () => {
    const fn = vi.fn();
    render(<Button label="Take payment" onClick={fn} />);
    await userEvent.click(screen.getByRole("button", { name: "Take payment" }));
    expect(fn).toHaveBeenCalledTimes(1);
  });
  it("is busy and ignores presses while loading", async () => {
    const fn = vi.fn();
    render(<Button label="Sending…" loading onClick={fn} />);
    const b = screen.getByRole("button", { name: "Sending…" });
    expect(b).toHaveAttribute("aria-busy", "true");
    await userEvent.click(b);
    expect(fn).not.toHaveBeenCalled();
  });
  it("defaults to type=button so it never submits a form by accident", () => {
    render(<Button label="Hold sale" />);
    expect(screen.getByRole("button")).toHaveAttribute("type", "button");
  });
  it("uses mango only through the pay variant, and applies the size", () => {
    render(<><Button label="Save" /><Button label="Take payment" variant="pay" size="lg" /></>);
    expect(screen.getByRole("button", { name: "Save" })).not.toHaveClass("sm-button--pay");
    expect(screen.getByRole("button", { name: "Take payment" })).toHaveClass("sm-button--pay", "sm-button--lg");
  });
  it("has no axe violations", async () => {
    const { container } = render(<Button label="Refund KES 65.00" variant="danger" />);
    const r = await axe.run(container);
    expect(r.violations).toEqual([]);
  });
});
