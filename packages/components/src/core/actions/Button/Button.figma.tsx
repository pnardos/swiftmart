// Code Connect: links Actions/Button (Figma 102:514) to this component. Publish with `npx figma connect publish`.
import figma from "@figma/code-connect";
import { Button } from ".";
figma.connect(Button, "https://www.figma.com/design/uyXn4k9bG40tkYkuXdnggf?node-id=102-514", {
  props: {
    label: figma.string("label"),
    variant: figma.enum("tone", { ink: "primary", mango: "pay", subtle: "subtle", outline: "secondary", danger: "danger", quiet_danger: "quiet-danger" }),
    size: figma.enum("size", { sm: "sm", md: "md", lg: "lg" }),
    disabled: figma.enum("state", { disabled: true }),
  },
  example: (p) => <Button {...p} />,
});
