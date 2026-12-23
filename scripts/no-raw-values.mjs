// Blocks raw design values in component code: hex colours, rgb(), and px/rem lengths other than 0.
// Tokens (var(--sm-…)) are the only way to set colour, space, size, radius and type.
// Allowed: files under internal/a11y.css (visually-hidden technique) and generated token files.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
const root = process.argv[2] ?? "src";
const ALLOW = [/internal[\\/]a11y\.css$/, /\.test\.tsx?$/];
const RULES = [
  [/(?<!\w)#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g, "raw hex colour"],
  [/\brgba?\(/g, "raw rgb() colour"],
  [/(?<![\w-])(?!0(?:px|rem)\b)\d*\.?\d+(px|rem)\b/g, "raw length"],
];
const files = []; const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : /\.(css|tsx?)$/.test(f) && files.push(p); } };
walk(root);
let n = 0;
for (const f of files) {
  if (ALLOW.some((r) => r.test(f))) continue;
  readFileSync(f, "utf8").split("\n").forEach((line, i) => {
    if (/^\s*(\/\/|\/\*|\*)/.test(line)) return;
    for (const [re, what] of RULES) for (const m of line.matchAll(re)) { n++; console.log(`${f}:${i + 1}: ${what} "${m[0]}"`); }
  });
}
console.log(n ? `${n} raw values: use tokens` : `raw values: 0 in ${files.length} files`);
process.exit(n ? 1 : 0);
