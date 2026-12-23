import { render, screen } from "@testing-library/react";
import axe from "axe-core";
import { Money, formatMoney } from ".";
describe("formatMoney", () => {
  it.each([[134000, "KES 1,340.00"], [5, "KES 0.05"], [0, "KES 0.00"], [-18500, "\u2212KES 185.00"], [1234567890, "KES 12,345,678.90"]])("%i → %s", (c, out) => {
    expect(formatMoney(c)).toBe(out);
  });
  it("refuses floats so money never passes through floating point", () => {
    expect(() => formatMoney(13.4)).toThrow(TypeError);
  });
});
describe("Money", () => {
  it("shows the VAT note only when asked", () => {
    const { rerender } = render(<Money cents={134000} />);
    expect(screen.queryByText(/VAT/)).toBeNull();
    rerender(<Money cents={134000} showNote />);
    expect(screen.getByText("incl. VAT 16%")).toBeInTheDocument();
  });
  it("reads as one amount at the largest size", () => {
    const { container } = render(<Money cents={134000} size="amount" />);
    expect(container.textContent).toBe("KES 1,340.00");
  });
  it("has no axe violations", async () => {
    const { container } = render(<Money cents={-18500} size="amount" showNote />);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
