# Changelog
All notable changes. Versions follow semver as set out in VERSIONING.md.

## 0.3.0 · 2026-12-23 · pre-release (not reviewed by an engineer)
The look Kevin approved on 23 December 2026: near-black ink, mango yellow, Bricolage Grotesque headings, rounder corners.
### Changed (breaking)
- Primitive colours are now `color.base.*`. The `cool`, `warm`, `green`, `terracotta`, `emerald`, `forest`, `amber`, `ochre`, `red`, `brick`, `blue` and `cobalt` groups are gone. Semantic names are unchanged, so apps that use only semantic tokens need no edits.
- Radii: sm 10, md 14, lg 20, xl 28. Display font: Bricolage Grotesque in every surface (was Instrument Sans at the till and Fraunces in the store). New shadows.
- Button: `danger` is now a solid red fill. The old, lighter treatment is `quiet-danger`.
- Till and Store now share colours. The store has a white page and more space.
### Added
- Tokens: `brand.accent`, `accent-hover`, `accent-soft`, `text.on-accent`, `text.accent`, `border.subtle`, `bg.inverse`, `bg.inverse-raised`, `text.on-inverse`, `text.on-inverse-muted`, seven `tint.*` colours, heading and number sizes, `font.weight.bold`.
- Button: `pay` (mango, only for the action that moves money), `subtle`, `quiet-danger`, and `size` sm, md, lg.
- Money: the largest size sets KES and the cents small.
### Fixed
- A clean install failed, because the components asked for tokens `^0.1.0` while the package was 0.2.0.
- Long sheets can now be scrolled with the keyboard.
### Known differences from Figma
- Dialog has no close button in the corner. Focus starts on the safe choice instead.
- Sheet has no drag handle.

## 0.2.0 · 2026-12-22 · pre-release (AI draft, not reviewed by an engineer)
### Added
- Components: TextField (text, phone with +254 prefix), PinPad (4 digits, tries left, locked), Sheet (half, full; close blocked while a prompt is pending), Dialog (default, danger; focus starts on the safe choice), AmountKeypad (cash_tender with Exact and next-note keys, change and short; refund_amount with a maximum). Stories, tests with axe, and Code Connect files for each. 10 components in total.
- Token `color.overlay.scrim` in all three surfaces (new primitives `color.alpha.*`). Not yet a Figma variable.
### Changed
- Content: phone help is "The 9 digits after +254, e.g. 712 345 678", to match the field's +254 prefix. The content system still says "Starts with 07 or 01"; one of the two needs to change.

## 0.1.0 · 2026-12-22 · pre-release (AI draft, not reviewed by an engineer)
### Added
- `@swiftmart/tokens`: DTCG 2025.10 source with 44 primitive colours, 21 semantic colours (aliases), 3 surfaces (till, store, till-hc) and 3 breakpoints, migrated from tokens v0.2 and the Figma variables. Built by Terrazzo to CSS custom properties, JS/TS and Android colour resources.
- `@swiftmart/components`: Button, StatusBadge, Banner, Money, PaymentPartRow, each with stories for every Figma variant and state, long-text stories, tests with axe, and Code Connect files.
- AI manifest (`dist-ai/llms.txt`, `dist-ai/swiftmart-system.json`) generated from Storybook docgen and the token build.
### Changed from the Figma file
- Money takes integer cents (`cents`), not a text value. Figma `tone=negative` follows from the sign.
- Button's Figma `state` maps to `disabled` and `loading`; pressed and focus are browser states.
