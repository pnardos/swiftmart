import { render, screen } from "@testing-library/react";
import axe from "axe-core";
import { Banner } from ".";
describe("Banner", () => {
  it("announces danger at once and other tones politely", () => {
    const { rerender } = render(<Banner tone="danger" title="Printer not found" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Printer not found");
    rerender(<Banner tone="info" title="You're offline" />);
    expect(screen.getByRole("status")).toHaveTextContent("You're offline");
  });
  it("has no axe violations", async () => {
    const { container } = render(<Banner tone="pending" title="Invoice pending">eTIMS is slow.</Banner>);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
