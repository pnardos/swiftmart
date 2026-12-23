import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { PinPad } from ".";
describe("PinPad", () => {
  it("returns 4 digits from taps and hardware keys, never showing them", async () => {
    const done = vi.fn();
    render(<PinPad title="Enter your PIN" onComplete={done} />);
    await userEvent.click(screen.getByRole("button", { name: "1" }));
    await userEvent.click(screen.getByRole("button", { name: "2" }));
    expect(screen.getByText("2 of 4 digits entered")).toBeInTheDocument();
    expect(screen.queryByText("12")).toBeNull();
    await userEvent.keyboard("34");
    expect(done).toHaveBeenCalledWith("1234");
    expect(screen.getByText("0 of 4 digits entered")).toBeInTheDocument();
  });
  it("says how many tries are left, and locks", () => {
    const { rerender } = render(<PinPad title="Enter your PIN" onComplete={() => {}} triesLeft={1} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Wrong PIN. 1 try left.");
    rerender(<PinPad title="Enter your PIN" onComplete={() => {}} lockedMessage="Locked after 3 wrong tries. Ask a manager." />);
    expect(screen.getByRole("button", { name: "5" })).toBeDisabled();
  });
  it("has no axe violations", async () => {
    const { container } = render(<PinPad title="Enter your PIN" onComplete={() => {}} triesLeft={2} />);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
