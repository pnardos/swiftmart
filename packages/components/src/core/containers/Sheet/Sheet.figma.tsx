import figma from "@figma/code-connect";
import { Sheet } from ".";
figma.connect(Sheet, "https://www.figma.com/design/uyXn4k9bG40tkYkuXdnggf?node-id=108-772", {
  props: {},
  example: () => <Sheet open title="Take payment" onClose={() => {}}>Content goes here</Sheet>,
});
