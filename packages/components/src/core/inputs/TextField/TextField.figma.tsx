import figma from "@figma/code-connect";
import { TextField } from ".";
figma.connect(TextField, "https://www.figma.com/design/uyXn4k9bG40tkYkuXdnggf?node-id=102-1094", {
  props: { type: figma.boolean("showPrefix", { true: "phone", false: "text" }), disabled: figma.enum("state", { disabled: true }), error: figma.enum("state", { error: "Enter 9 digits after +254, e.g. 712 345 678" }) },
  example: (p) => <TextField label="Phone number" {...p} />,
});
