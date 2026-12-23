import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { AmountKeypad, quickTender, type AmountKeypadProps } from ".";
const C = (p: Omit<AmountKeypadProps, "onChange">) => { const [c, set] = useState(p.cents); return <AmountKeypad {...p} cents={c} onChange={set} />; };
describe("quickTender", () => {
  it.each([[134000, [200000, 500000]], [65000, [100000, 500000]], [480000, [500000, 1000000]], [200000, [300000, 500000]]])("%i → %j", (b, out) => {
    expect(quickTender(b)).toEqual(out);
  });
});
describe("AmountKeypad", () => {
  it("does the sums: change and short", async () => {
    render(<C mode="cash_tender" cents={0} balanceDueCents={134000} />);
    expect(screen.getByText("Short by KES 1,340.00")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "1" }));
    await userEvent.click(screen.getByRole("button", { name: "5" }));
    await userEvent.click(screen.getByRole("button", { name: "Double zero" }));
    // The large amount sets KES and the cents smaller, so read the whole amount.
    expect(document.querySelector(".sm-money--amount")).toHaveTextContent("KES 1,500.00");
    expect(screen.getByText("Balance due KES 1,340.00 · change KES 160.00")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "KES 5,000.00" }));
    expect(screen.getByText("Balance due KES 1,340.00 · change KES 3,660.00")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Exact, KES 1,340.00" }));
    expect(screen.getByText("Balance due KES 1,340.00 · change KES 0.00")).toBeInTheDocument();
  });
  it("warns when a refund is more than was paid", async () => {
    render(<C mode="refund_amount" cents={0} maxCents={18500} />);
    await userEvent.keyboard("{Tab}"); // focus inside the group
    await userEvent.keyboard("200");
    expect(screen.getByText("More than was paid. Up to KES 185.00.")).toBeInTheDocument();
    await userEvent.keyboard("{Backspace}{Backspace}");
    expect(screen.getByText("Up to KES 185.00")).toBeInTheDocument();
  });
  it("has no axe violations", async () => {
    const { container } = render(<C mode="cash_tender" cents={150000} balanceDueCents={134000} />);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
