import figma from "@figma/code-connect";
import { PinPad } from ".";
figma.connect(PinPad, "https://www.figma.com/design/uyXn4k9bG40tkYkuXdnggf?node-id=16-379", {
  props: { triesLeft: figma.enum("state", { error: 2 }), lockedMessage: figma.enum("state", { locked: "Locked after 3 wrong tries. Ask a manager." }) },
  example: (p) => <PinPad title="Enter your PIN" onComplete={(pin) => console.log(pin)} {...p} />,
});
