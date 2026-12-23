import figma from "@figma/code-connect";
import { PaymentPartRow } from ".";
figma.connect(PaymentPartRow, "https://www.figma.com/design/uyXn4k9bG40tkYkuXdnggf?node-id=2-175", {
  props: {
    method: figma.enum("method", { mpesa: "mpesa", cash: "cash", card: "card" }),
    state: figma.enum("state", { draft: "draft", prompt_sent: "prompt_sent", checking: "checking", confirmed: "confirmed", failed: "failed", cancelled: "cancelled", reversed: "reversed" }),
  },
  example: (p) => <PaymentPartRow {...p} cents={100000} phone="0712345678" />,
});
