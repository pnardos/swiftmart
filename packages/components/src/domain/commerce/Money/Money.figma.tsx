import figma from "@figma/code-connect";
import { Money } from ".";
figma.connect(Money, "https://www.figma.com/design/uyXn4k9bG40tkYkuXdnggf?node-id=15-187", {
  props: { size: figma.enum("size", { small: "small", body: "body", row: "row", amount: "amount" }), showNote: figma.boolean("showNote") },
  example: (p) => <Money cents={134000} {...p} />,
});
