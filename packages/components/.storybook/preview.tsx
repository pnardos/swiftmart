import type { Preview } from "@storybook/react-vite";
import "../src/styles.css";

/** Toolbar switch for the three colour surfaces. Every story renders inside data-surface, as the apps do. */
const preview: Preview = {
  globalTypes: {
    surface: {
      description: "Colour surface (Figma Color modes)",
      toolbar: { title: "Surface", icon: "paintbrush", items: [
        { value: "till", title: "Till" }, { value: "store", title: "Store" }, { value: "till-hc", title: "Till high contrast" }], dynamicTitle: true },
    },
  },
  initialGlobals: { surface: "till" },
  decorators: [(Story, ctx) => (
    <div data-surface={ctx.globals.surface} style={{ padding: "var(--sm-space-6)", background: "var(--sm-color-bg-canvas)", minHeight: "100%" }}>
      <Story />
    </div>
  )],
  parameters: {
    a11y: { test: "error" },
    controls: { expanded: true },
    viewport: { options: {
      compact: { name: "Compact 360 (low-end Android)", styles: { width: "360px", height: "740px" } },
      medium: { name: "Medium 768 (till tablet)", styles: { width: "768px", height: "1024px" } },
      expanded: { name: "Expanded 1280 (back office)", styles: { width: "1280px", height: "800px" } } } },
  },
};
export default preview;
