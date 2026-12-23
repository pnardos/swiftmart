import { render, screen } from "@testing-library/react";
import axe from "axe-core";
import { StatusBadge } from ".";
describe("StatusBadge", () => {
  it("always shows the state as a word, not colour alone", () => {
    render(<StatusBadge status="danger" label="Not paid" />);
    expect(screen.getByText("Not paid")).toBeVisible();
  });
  it("has no axe violations", async () => {
    const { container } = render(<StatusBadge status="success" label="Paid" />);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
