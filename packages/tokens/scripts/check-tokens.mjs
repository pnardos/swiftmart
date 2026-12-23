// CI check: every source token is in the build, the CSS has one block per surface and breakpoint,
// and no generated file was edited by hand (rebuild and compare).
import { readFileSync, readdirSync } from "node:fs";
import { execSync } from "node:child_process";
const walk = (o, n = 0) => Object.entries(o).reduce((c, [k, v]) => k.startsWith("$") ? c : (v && typeof v === "object" && "$value" in v ? c + 1 : c + walk(v, n)), 0);
const src = ["src/primitives.tokens.json", "src/semantic.tokens.json", "src/modes/layout-compact.tokens.json"].map((f) => walk(JSON.parse(readFileSync(f, "utf8")))).reduce((a, b) => a + b);
const before = readFileSync("dist/tokens.css", "utf8");
execSync("npx tz build", { stdio: "pipe" }); execSync("node scripts/build-android.mjs", { stdio: "pipe" });
const css = readFileSync("dist/tokens.css", "utf8");
const rootVars = (css.split("}")[0].match(/--sm-[a-z0-9-]+:/g) || []).length;
const errors = [];
if (rootVars !== src) errors.push(`:root has ${rootVars} variables, source has ${src}`);
for (const sel of ['[data-surface="store"]', '[data-surface="till-hc"]', "@media (min-width: 768px)", "@media (min-width: 1280px)"]) if (!css.includes(sel)) errors.push("missing block " + sel);
if (before !== css) errors.push("dist/tokens.css was out of date or edited by hand (rebuilt now; commit the result)");
if (/#[0-9a-f]{3,8}\b/i.test(css.split("}")[0].replace(/--sm-color-[a-z0-9-]+-\d+: #[0-9a-f]+;|--sm-color-white: #[0-9a-f]+;|--sm-color-(hc|base)-[a-z0-9-]+: #[0-9a-f]+;|--sm-elevation-[a-z]+: [^;]+;/gi, ""))) errors.push("a semantic colour resolves to a raw hex instead of an alias");
console.log(`source tokens ${src} · :root variables ${rootVars} · android files ${readdirSync("dist/android/till/res").length + readdirSync("dist/android/store/res").length}`);
if (errors.length) { console.error(errors.join("\n")); process.exit(1); } else console.log("tokens check: pass");
