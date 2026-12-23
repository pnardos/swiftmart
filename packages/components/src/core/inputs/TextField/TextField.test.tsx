import { render, screen } from "@testing-library/react";
import axe from "axe-core";
import { TextField } from ".";
describe("TextField", () => {
  it("links label, helper and error to the input", () => {
    const { rerender } = render(<TextField label="Phone number" type="phone" helper="The 9 digits after +254" />);
    const input = screen.getByLabelText("Phone number");
    expect(input).toHaveAccessibleDescription("The 9 digits after +254");
    expect(input).toHaveAttribute("inputmode", "numeric");
    rerender(<TextField label="Phone number" type="phone" helper="The 9 digits after +254" error="Enter 9 digits after +254, e.g. 712 345 678" />);
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription("Enter 9 digits after +254, e.g. 712 345 678");
  });
  it("has no axe violations in error state", async () => {
    const { container } = render(<TextField label="Phone number" type="phone" error="Enter 9 digits after +254" />);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
