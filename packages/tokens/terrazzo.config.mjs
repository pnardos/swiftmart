import { defineConfig } from "@terrazzo/cli";
import css from "@terrazzo/plugin-css";
import js from "@terrazzo/plugin-js";
const surfaces = { till: ":root, [data-surface=\"till\"]", store: "[data-surface=\"store\"]", "till-hc": "[data-surface=\"till-hc\"]" };
const bps = { medium: "@media (min-width: 768px)", expanded: "@media (min-width: 1280px)" };
export default defineConfig({
  tokens: ["./src/swiftmart.resolver.json"],
  outDir: "./dist/",
  plugins: [
    js({ js: "tokens.js" }),
    css({
      filename: "tokens.css",
      legacyHex: true,
      variableName: (t) => "sm-" + t.id.replace(/\./g, "-"),
      permutations: [
        ...Object.entries(surfaces).map(([surface, sel]) => ({
          input: { surface, breakpoint: "compact" },
          prepare: (c) => `${sel} {\n${c}\n}`,
          ...(surface === "till" ? {} : { include: ["color.bg.*","color.text.*","color.border.*","color.brand.*","color.status.**","color.overlay.*","font.family.*","density.*"] }),
        })),
        ...Object.entries(bps).map(([breakpoint, mq]) => ({
          input: { surface: "till", breakpoint },
          include: ["layout.*"],
          prepare: (c) => `${mq} {\n  :root {\n${c}\n  }\n}`,
        })),
      ],
    }),
  ],
});
