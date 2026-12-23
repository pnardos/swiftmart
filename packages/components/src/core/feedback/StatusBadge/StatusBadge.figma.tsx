import figma from "@figma/code-connect";
import { StatusBadge } from ".";
figma.connect(StatusBadge, "https://www.figma.com/design/uyXn4k9bG40tkYkuXdnggf?node-id=2-62", {
  props: { label: figma.string("label"), status: figma.enum("status", { success: "success", pending: "pending", danger: "danger", info: "info", neutral: "neutral" }) },
  example: (p) => <StatusBadge {...p} />,
});
