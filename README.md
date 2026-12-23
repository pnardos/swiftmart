# SwiftMart design system (code)
Status: 0.3.0 pre-release. The look is approved (23 December 2026); the code is not yet reviewed by an engineer. Lives in project files until a GitHub repository is connected.

| Package | What | Source of truth |
|---|---|---|
| `packages/tokens` | DTCG 2025.10 tokens → CSS, JS/TS, Android colours (Terrazzo) | `src/*.tokens.json` + `src/swiftmart.resolver.json` |
| `packages/components` | React + TypeScript components, Storybook 11, Vitest + axe, Code Connect files | each component's folder |

```sh
npm ci
npm run build   # tokens, Storybook (packages/components/storybook-static), AI manifest
npm run check   # token drift, types, raw-value lint, tests, structure
npm run storybook -w @swiftmart/components
```
Use in an app: `import "@swiftmart/components/styles.css"`, put `data-surface="till" | "store" | "till-hc"` on the root, then `import { Button } from "@swiftmart/components/button"`.

Tokens: edit `packages/tokens/src`, never `dist`. Figma variables are pushed from this source; `scripts/migrate_tokens.py` was a one-time migration (v0.2 + Figma export, 2026-12-22).
Android (Capacitor shell): copy `packages/tokens/dist/android/<app>/res/values/*.xml` into the native project's `res/values` and use `theme-color.json` in the web manifest. Screens themselves use `tokens.css` in the WebView.
