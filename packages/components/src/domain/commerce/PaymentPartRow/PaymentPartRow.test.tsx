import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { PaymentPartRow, maskPhone } from ".";

describe("PaymentPartRow", () => {
  it("masks the phone number", () => {
    expect(maskPhone("0712345678")).toBe("0712 *** 678");
    expect(maskPhone("+254 712 345 678")).toBe("0712 *** 678");
  });
  it("offers one action per state, in lexicon words", async () => {
    const send = vi.fn();
    const { rerender } = render(<PaymentPartRow method="mpesa" state="draft" cents={100000} phone="0712345678" onSend={send} />);
    await userEvent.click(screen.getByRole("button", { name: "Send M-Pesa prompt" }));
    expect(send).toHaveBeenCalled();
    rerender(<PaymentPartRow method="mpesa" state="prompt_sent" cents={100000} phone="0712345678" secondsLeft={45} />);
    expect(screen.queryByRole("button")).toBeNull(); // never a second prompt while one is pending
    expect(screen.getByText(/0:45 left. Don't send another prompt./)).toBeInTheDocument();
    rerender(<PaymentPartRow method="mpesa" state="checking" cents={100000} />);
    expect(screen.getByRole("button", { name: "Check status" })).toBeInTheDocument();
  });
  it("withholds Send while another M-Pesa prompt is pending", () => {
    render(<PaymentPartRow method="mpesa" state="draft" cents={100} anotherPromptPending />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("Wait for the other M-Pesa prompt to finish.")).toBeInTheDocument();
  });
  it("shows the confirmation code when paid", () => {
    render(<PaymentPartRow method="mpesa" state="confirmed" cents={100000} code="SLK4H7Q2XP" />);
    expect(screen.getByText("Paid")).toBeInTheDocument();
    expect(screen.getByText("M-Pesa code SLK4H7Q2XP")).toBeInTheDocument();
  });
  it("puts the money state first when it fails", () => {
    render(<PaymentPartRow method="mpesa" state="failed" cents={100000} reason="Shopper cancelled the prompt" />);
    expect(screen.getByText("Shopper cancelled the prompt. Nothing was taken from the shopper.")).toBeInTheDocument();
  });
  it("announces a state change in a live region, not each countdown tick", () => {
    const { rerender, container } = render(<PaymentPartRow method="mpesa" state="prompt_sent" cents={1} secondsLeft={45} />);
    const live = container.querySelector("[aria-live=polite]")!;
    expect(live.textContent).toBe("");
    rerender(<PaymentPartRow method="mpesa" state="prompt_sent" cents={1} secondsLeft={44} />);
    expect(live.textContent).toBe("");
    rerender(<PaymentPartRow method="mpesa" state="confirmed" cents={1} code="ABC" />);
    expect(live.textContent).toBe("M-Pesa: Paid. M-Pesa code ABC");
  });
  it("rejects states a method can't be in", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<PaymentPartRow method="cash" state="checking" cents={1} />)).toThrow(/cash has no "checking"/);
  });
  it("has no axe violations in any M-Pesa state", async () => {
    for (const state of ["draft", "prompt_sent", "checking", "confirmed", "failed", "cancelled", "reversed"] as const) {
      const { container, unmount } = render(<PaymentPartRow method="mpesa" state={state} cents={100000} code="X" reason="Declined" />);
      expect((await axe.run(container)).violations).toEqual([]);
      unmount();
    }
  });
});
