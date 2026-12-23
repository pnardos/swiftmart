import figma from "@figma/code-connect";
import { Banner } from ".";
figma.connect(Banner, "https://www.figma.com/design/uyXn4k9bG40tkYkuXdnggf?node-id=102-1130", {
  props: { tone: figma.enum("tone", { info: "info", success: "success", warning: "pending", danger: "danger" }) },
  example: (p) => <Banner {...p} title="You're offline">Sales still work and are sent when the connection is back.</Banner>,
});
