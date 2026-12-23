// Builds the machine-readable system description AI tools read (llms.txt + JSON), from generated sources only:
// Storybook docgen (props), Code Connect files (Figma node), the token build, and the content system's pattern map.
// Run after `build-storybook`. Output: packages/components/dist-ai/.
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
const C = "packages/components";
const docDir = join(C, "storybook-static/services/core/docgen");
if (!existsSync(docDir)) { console.error("run build-storybook first"); process.exit(1); }
const pkg = JSON.parse(readFileSync(join(C, "package.json"), "utf8"));
const subpath = Object.fromEntries(Object.entries(pkg.exports).map(([k, v]) => [v.replace(/^\.\//, ""), k]));
const CONTENT = { Button: "Button label", StatusBadge: "Payment state", Banner: "Notification / banner", Money: "Money formats", PaymentPartRow: "Payment state" };
const components = [];
for (const f of readdirSync(docDir)) {
  const c = Object.values(JSON.parse(readFileSync(join(docDir, f), "utf8")).components)[0];
  const meta = c.reactComponentMeta; const dir = meta.filePath.replace(/\/index\.ts$/, "");
  const figmaFile = readdirSync(join(C, dir)).find((x) => x.endsWith(".figma.tsx"));
  const node = figmaFile ? (readFileSync(join(C, dir, figmaFile), "utf8").match(/node-id=([\d-]+)/) || [])[1]?.replace("-", ":") : null;
  components.push({
    name: meta.exportName, description: c.description,
    import: `import { ${meta.exportName} } from "${pkg.name}${(subpath[meta.filePath.replace(/^src/, "src")] ?? ".").slice(1)}";`,
    figmaNode: node, contentPattern: CONTENT[meta.exportName] ?? null,
    props: Object.values(meta.props).filter((p) => !p.parent || !/node_modules/.test(p.parent.fileName)).map((p) => ({ name: p.name, type: p.type.raw ?? p.type.name, required: p.required, description: p.description })),
  });
}
const css = readFileSync("packages/tokens/dist/tokens.css", "utf8").split("}")[0];
const tokens = [...css.matchAll(/(--sm-[a-z0-9-]+):/g)].map((m) => m[1]).filter((t) => !/--sm-color-(?!bg|text|border|brand|status|overlay)/.test(t));
mkdirSync(join(C, "dist-ai"), { recursive: true });
writeFileSync(join(C, "dist-ai/swiftmart-system.json"), JSON.stringify({ name: "SwiftMart design system", version: pkg.version, generated: "do not edit; run scripts/ai-manifest.mjs",
  rules: ["Use only these components and semantic tokens; never primitives (--sm-color-base-ink) or raw values.", "Every amount goes through Money with integer cents.", "Status is a dot plus a word (StatusBadge); never colour alone.", "Wrap screens in data-surface=\"till\" | \"store\" | \"till-hc\".", "Copy follows design-work/system/2026-12-22-content-system.md."],
  components, semanticTokens: tokens }, null, 2) + "\n");
const md = [`# SwiftMart design system (${pkg.version})`, "", "> React components and tokens for a Kenyan grocery till and store. Generated; do not edit.", "", "## Rules",
  "- Use only the components and semantic tokens below. No raw hex, px or primitive colour tokens.", "- Money: `<Money cents={134000} />` → KES 1,340.00. Integer cents only.", "- Status: StatusBadge (dot + word). Never colour alone.", "- Surfaces: `data-surface=\"till\" | \"store\" | \"till-hc\"` on the app root.", "",
  "## Components", ...components.map((c) => `### ${c.name}\n${c.description}\n\n\`${c.import}\`  · Figma ${c.figmaNode} · content pattern: ${c.contentPattern}\n\n${c.props.map((p) => `- \`${p.name}${p.required ? "" : "?"}: ${p.type}\` ${p.description}`).join("\n")}\n`),
  "## Semantic tokens", tokens.map((t) => `\`${t}\``).join(" · ")].join("\n");
writeFileSync(join(C, "dist-ai/llms.txt"), md + "\n");
console.log(`AI manifest: ${components.length} components, ${tokens.length} semantic tokens`);
