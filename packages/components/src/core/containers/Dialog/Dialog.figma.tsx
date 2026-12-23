import figma from "@figma/code-connect";
import { Dialog } from ".";
figma.connect(Dialog, "https://www.figma.com/design/uyXn4k9bG40tkYkuXdnggf?node-id=108-766", {
  props: { title: figma.string("title"), body: figma.string("description") },
  example: (p) => <Dialog open dismissLabel="Keep sale" confirmLabel="Hold sale" onConfirm={() => {}} onDismiss={() => {}} {...p} />,
});
