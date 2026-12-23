import figma from "@figma/code-connect";
import { AmountKeypad } from ".";
figma.connect(AmountKeypad, "https://www.figma.com/design/uyXn4k9bG40tkYkuXdnggf?node-id=16-264", {
  props: { mode: figma.enum("mode", { cash_tender: "cash_tender", refund_amount: "refund_amount" }) },
  example: (p) => <AmountKeypad cents={150000} balanceDueCents={134000} onChange={() => {}} {...p} />,
});
