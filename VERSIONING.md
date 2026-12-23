# Versioning and release policy (draft)
- **Semver per package.** Tokens and components version separately. Pre-1.0 (now): minor may break; every break is listed in the changelog with a migration line.
- **Major** (from 1.0): a removed or renamed component, prop, token or variant; a changed default; a token value change that breaks contrast in any surface.
- **Minor:** new component, prop, variant, token or surface. **Patch:** fixes with no API change, copy fixes, docs.
- **Deprecation:** mark with `@deprecated` (code), `$deprecated` (DTCG token) and move to the Deprecated page (Figma). Keep working for at least two minor releases with a console warning in development; remove only in a major after that.
- **Release steps:** changelog entry → `npm run check` in tokens → tests, lint, structure check, Storybook build → Kevin signs off each changed component in Storybook in all three surfaces → tag `tokens@x.y.z` / `components@x.y.z` → publish (private GitHub Packages once the repository exists).
- **Figma:** publish the library with the same version in the description; a token rename is made in the DTCG source first, then pushed to Figma variables.
- **Who reviews:** production code needs an engineer's review even when drafted with AI tools (Kevin is the engineer today; that is a single point of failure, see the maturity audit).
