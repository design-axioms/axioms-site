---
stage: recommended
---

# RFC: `@design-axioms/color-ui` — Shared Static Token Kit and Lazy Lit Environment Popover

## Summary

Introduce `@design-axioms/color-ui` as a dedicated workspace package inside `axiomatic-color` (`packages/ui`) providing two consumer-facing, dogfoodable contracts: a 0 KB static Light-DOM HTML+CSS kit for Color token pills and APCA contrast badges, and a single lazy-loaded Lit `<axm-theme-popover>` component that mounts into Typebook's `#theme-menu [data-environment-slot]` (or any host app's popover container) over one singleton `ReactiveTheme` controller. `axioms-site` adopts `@design-axioms/color-ui` in Pass 2, compiling editorial token pills at build time and deleting its imperative `env-control.ts` and `enhanceTokenPills()` glue, while keeping clean seams for a future cross-pillar Axiomatic DevTools layer.

## Motivation

Today, the same Color UI primitives exist in incompatible copies across `axioms-site` and `axiomatic-color`:

1. **Inline token pills (`Token.vue` vs. `code[data-token]`):** `axiomatic-color` renders 54+ inline token pills through a Vue 3 SFC that mounts a Shadow DOM host and adopts a `CSSStyleSheet` per pill, breaking native Forced Colors inheritance in Firefox and Safari and shipping Vue runtime weight on static prose pages. `axioms-site` uses client-side DOM mutation (`enhanceTokenPills()` in `src/tokens.ts`) to upgrade `<code data-token>` at runtime instead of emitting static HTML at build time.
2. **APCA contrast badges (`ApcaBadge.vue` vs. `renderApcaBadge()`):** `axiomatic-color`'s `ApcaBadge.vue` hardcodes light-only hex colors (`#18794e`, `#915930`) without dark-mode contrast or Forced Colors borders, while `axioms-site` duplicates the SVG and status logic imperatively in `src/tokens.ts`.
3. **Atmosphere and contrast controls (`AtmosphereDropdown.vue` + `HcToggle.vue` vs. `src/env-control.ts`):** `axiomatic-color` ships a 714-line Vue SFC with an `<input>` illegally nested inside `<summary>` and multiple reactive solver loops, while `axioms-site` ships a 363-line imperative `document.createElement` module (`src/env-control.ts`) wired into Typebook's `[data-environment-slot]`.

Putting the replacement inside `axioms-site/src/ui/` would turn these into site-only glue, forcing `axiomatic-color` docs and downstream Axiomatic consumers to either duplicate them or depend on the marketing site. Conversely, inventing a cross-pillar `@design-axioms/devtools` package before Pass 3 integrates Color into `axioms.design` would force premature multi-pillar coupling before the integrated docs show us the real shape of a unified DevTools product.

Packaging the Color-domain infrastructure in `@design-axioms/color-ui` inside `axiomatic-color` keeps `@design-axioms/color` core at zero UI framework dependencies, lets `axiomatic-color` standalone docs and `axioms-site` consume the exact same published package without circular releases, and establishes clean Light-DOM, CSS-layer, and controller seams that a future cross-pillar DevTools layer can lift up once proven.

## Guide-Level Explanation

### 1. 0 KB Static Light-DOM Token Pills and APCA Badges

`@design-axioms/color-ui` exports a standalone stylesheet (`@design-axioms/color-ui/tokens.css`, scoped inside `@layer axm.site.instruments`) and pure TypeScript helpers (`renderTokenPillHtml`, `createTokenPill`, `renderApcaBadgeHtml`, `renderApcaBadge`, `compileTokenMarkup`) with zero runtime framework dependencies.

At build time, `axioms-site` (and in Pass 3, Color's 14 documentation pages) compiles `<code data-token="...">`, `<Token name="..." />`, and `<ApcaBadge ... />` directly into static Light-DOM HTML. Static prose pages ship 0 KB of pill or badge JavaScript while still responding automatically to light/dark mode, Brand/Accent shifts, High Contrast, and Forced Colors because each Color pill wears its real `@design-axioms/color` classes:

```html
<!-- Surface token -->
<span class="axm-token-pill axm-token-surface surface-card border-decorative">
  <code class="text-high">.surface-card</code>
</span>

<!-- Text token (decorative glyph hidden from AT) -->
<span class="axm-token-pill axm-token-text surface-card border-decorative">
  <span class="axm-token-glyph text-subtle" aria-hidden="true">A</span>
  <code class="text-strong">.text-subtle</code>
</span>

<!-- Border token -->
<span class="axm-token-pill axm-token-border surface-card border-decorative">
  <span class="axm-token-swatch border-interactive" aria-hidden="true"></span>
  <code class="text-strong">.border-interactive</code>
</span>

<!-- Wildcard token (.surface-*, .text-*, .border-*, .hue-*) -->
<span class="axm-token-pill axm-token-wildcard surface-card border-decorative" data-token-group="surface">
  <span class="axm-token-dot" aria-hidden="true"></span>
  <code class="text-strong">.surface-*</code>
</span>
```

APCA contrast badges use the same Light-DOM contract (as `<a href="...">` when linked from prose, or `<span>` inside live instruments):

```html
<span class="apca-badge apca-met" title="APCA Lc 95 (target: Lc 95)">
  <svg class="apca-icon" viewBox="0 0 12 12" fill="none" aria-hidden="true">…</svg>
  <span class="apca-value">Lc 95</span>
  <span class="apca-label">Body</span>
</span>
```

Dynamic JS instruments (`/why/` in Pass 2; `PaletteGrid`, `ValidityGrid`, `SurfaceMap`, `PreferencesPreview`, `TaperCurve` in Pass 3) import the exact same pure DOM helpers (`createTokenPill`, `renderApcaBadge`), eliminating runtime `enhanceTokenPills()` DOM replacement on prose pages. Non-Color token pills on `axioms.design` (Layout `Switcher` / `data-axm-*` and Interaction `popover` / `audit()`) remain a tiny local extension in `axioms-site` so `@design-axioms/color-ui` has zero coupling to Layout or Interaction.

### 2. Lazy Lit `<axm-theme-popover>` inside Typebook's `[data-environment-slot]`

Typebook's global masthead renders a 0 KB native `System / Light / Dark` radio fieldset inside `#theme-menu` on every page. Pages with live color specimens (`/`, `/why/`, and in Pass 3 `/color/**`) declare `environmentControl: assets/env-control.js` in frontmatter.

On the first `beforetoggle` open of `#theme-menu` (or immediately on page load if `sessionStorage` already holds custom Brand/Accent overrides), Typebook dynamically imports `assets/env-control.js`, which delegates directly to `@design-axioms/color-ui/theme-popover` to register and mount `<axm-theme-popover>` into `[data-environment-slot]`.

`<axm-theme-popover>` is a Light-DOM Lit element (`createRenderRoot() { return this; }`) styled by `@design-axioms/color-ui/theme-popover.css` inside `@layer axm.site.instruments`. It renders:

- A header row with `Atmosphere & contrast` heading and an always-visible `Reset` button using `aria-disabled="true"` (with an activation guard, `GrayText` under Forced Colors, and a `role="status"` live announcement) when already at defaults.
- Brand and Accent `<details>` disclosures with clean `<summary>` rows (swatch dot, channel label, and read-only hex readout; zero interactive controls inside `<summary>`). Inside each `<details>` body:
  - Light-DOM `<input type="range">` Hue and Chroma sliders with explicit `<label for>` associations and `<datalist>` hue landmarks.
  - A validated hex `<input type="text">` with explicit `<label for>` so Color docs users retain direct hex entry without breaking `<summary>` semantics.
  - Preset swatch buttons with `aria-pressed`.
- A Contrast simulation `<fieldset>` with native `<input type="radio">` controls (`Default`, `High contrast`, `Forced colors`) toggling `.hc-simulate` / `.fc-simulate` on `document.documentElement` without outranking real OS preference queries.

All controls read and write through one singleton `ThemeController` (`@design-axioms/color-ui/theme-controller`, wrapping `@design-axioms/color/browser`'s `createReactiveTheme` with `layer: "axm"`), so Pass 3's 5 interactive Color instruments subscribe to the same solved output with zero duplicate `solve()` loops.

## Reference-Level Explanation

### Package Layout (`packages/ui` in `design-axioms/axiomatic-color`)

- **Package name:** `@design-axioms/color-ui` (published alongside `@design-axioms/color` via `release-plan` on the `alpha` dist-tag).
- **Dependencies:** `@design-axioms/color: workspace:^` and `lit` (only imported by Lit component subpaths; static token/APCA subpaths have zero `lit` imports).
- **Subpath exports:**
  - `@design-axioms/color-ui/tokens` — pure TS helpers (`classifyColorToken`, `renderTokenPillHtml`, `createTokenPill`, `renderApcaBadgeHtml`, `renderApcaBadge`, `compileColorDocMarkup`) with zero DOM-framework dependency (usable in Node build scripts and browsers).
  - `@design-axioms/color-ui/tokens.css` — Light-DOM CSS for `.axm-token-pill` and `.apca-badge` wrapped in `@layer axm.site.instruments`.
  - `@design-axioms/color-ui/theme-controller` — zero-solver `SiteThemeStore` (`getSiteThemeStore`) + lazy `initReactiveThemeController` singleton synced with Typebook's `localStorage["reader-theme"]`, `document.documentElement.dataset.theme`, `input[name="reader-theme"]`, and `sessionStorage`.
  - `@design-axioms/color-ui/theme-popover` — Light-DOM Lit `<axm-theme-popover>` custom element and `mountEnvironmentControl(slot, options?)` helper matching Typebook's `[data-environment-slot]` contract.
  - `@design-axioms/color-ui/theme-popover.css` — Light-DOM CSS for `<axm-theme-popover>` wrapped in `@layer axm.site.instruments` (including `@media (forced-colors: active)` and `@media (prefers-reduced-motion: reduce)`).

### Static Token & APCA Invariants

- **Light DOM only:** Zero Shadow DOM, zero per-pill `CSSStyleSheet` adoption, zero client JS for static prose.
- **Accessible names:** All decorative previews (`.axm-token-glyph`, `.axm-token-swatch`, `.axm-token-dot`, `.apca-icon`) carry `aria-hidden="true"`.
- **Dual-mode & Forced Colors:** `.apca-met`, `.apca-close`, `.apca-unmet`, and `.apca-info` use `light-dark()` (or solved tokens) with verified contrast in both light and dark modes, plus explicit `1px solid currentColor` borders under `@media (forced-colors: active)` and `.fc-simulate`.

### Lazy Lit `<axm-theme-popover>` Invariants

- **Idempotent mounting:** `mountEnvironmentControl(slot)` guards against double-mount on the same slot.
- **Zero-cost on non-specimen pages:** Pages without `environmentControl` (`/manifesto/`, `/architecture/`, `/layout/**`, `/interaction/**`, `/api/**`, `/interaction/rig/`) load 0 KB of `lit` and 0 KB of `@design-axioms/color/browser`.
- **Accessibility & interaction invariants** (verified by `@design-axioms/interaction` `audit(page, { probe: true })` across Chromium, Firefox, and WebKit):
  - Zero nested interactive elements inside `<summary>`.
  - Every `<input>` (range sliders, hex text inputs, contrast radios) has an explicit `<label for>` or `aria-label`.
  - Hex input validates via `parseKeyColor()`, sets `aria-invalid="true"` on invalid input without clobbering the active theme, and normalizes back to the active hex on blur.
  - `Reset` uses `aria-disabled="true"` when unmodified, guards activation, styles with `GrayText` under Forced Colors, and updates a polite `role="status"` region on click.
  - Zero manual `Escape` listeners; native `#theme-menu` `popover="auto"` owns dismissal and conditional focus restoration.
  - Preset pills and segmented contrast radios stay non-overlapping down to 320px viewports and on Ubuntu Linux font metrics.

### `axioms-site` Integration (Pass 2)

- `scripts/assemble-pillars.ts` compiles `<code data-token="...">` in editorial Markdown to static Light-DOM HTML at build time using `@design-axioms/color-ui/tokens` (falling back to a tiny local helper for Layout/Interaction tokens).
- `src/tokens.ts` deletes `enhanceTokenPills()` and delegates Color pill/APCA badge rendering to `@design-axioms/color-ui/tokens`.
- `src/env-control.ts` shrinks to a thin entry point re-exporting `mountEnvironmentControl` from `@design-axioms/color-ui/theme-popover` configured with `card: 2` and `layer: "axm"`.
- `src/site.css` imports `@design-axioms/color-ui/tokens.css` and `@design-axioms/color-ui/theme-popover.css` (deleting the duplicated local popover/token/badge rules).

## Drawbacks

- **Adds `lit` to `@design-axioms/color-ui` and `axioms-site`'s lazy `env-control.js` bundle:** Adds ~6 KB gzip to the lazy popover chunk (and later Pass 3 interactive Color instruments). Static reading, API, Layout, and Interaction pages remain at 0 KB.
- **Requires a `release-plan` publish of `@design-axioms/color-ui`:** Because `axioms-site` consumes published packages (never out-of-repo `file:` links), Pass 2 lands in `axiomatic-color` first, publishes `@design-axioms/color-ui@0.1.0-alpha.x`, and then wires into `axioms-site`.

## Rationale and Alternatives

- **Site-only `axioms-site/src/ui/`:** Rejected because it turns reusable Color UI primitives into marketing-site glue, blocking `axiomatic-color`'s own standalone docs and downstream adopters from reusing them.
- **Immediate cross-pillar `@design-axioms/devtools` package:** Deferred intentionally. Putting Color-domain infrastructure in `@design-axioms/color-ui` avoids circular release coupling with `@design-axioms/color` and avoids guessing the Layout/Interaction inspector seam before Pass 3 integrates all three pillars on `axioms.design`.
- **Keep imperative `env-control.ts` + runtime `enhanceTokenPills()`:** Does not scale cleanly to Pass 3's 5 interactive Color instruments or Color's 54+ inline `<Token>` usages, and leaves runtime DOM churn on static editorial pages.
- **Shadow DOM for `<axm-theme-popover>` or `<Token>`:** Rejected by the 5-seat architecture review; Shadow DOM breaks Forced Colors inheritance for inline pills in Firefox/Safari and duplicates adopted stylesheets.

## Unresolved Questions

- **Implementation-level (settle during Stage 2):**
  1. Exact `release-plan` configuration for adding a third workspace package (`packages/ui`) to `axiomatic-color` (trusted npm publisher setup for `@design-axioms/color-ui` vs. verifying OIDC settings).
  2. Whether `compileColorDocMarkup` should live in `@design-axioms/color-ui/tokens` directly or as a small subpath `@design-axioms/color-ui/compile` to keep the browser bundle completely free of Markdown/HTML regexes.
- **Stage 3 real-use observation (revisit after Pass 2 + Pass 3 integration):**
  3. Which enhancements `<axm-theme-popover>` needs based on real product/docs use (e.g., explicit Close button, anchor-chroma snap-back from `AtmosphereDropdown.vue`, or additional environmental axes).
  4. Which parts of `@design-axioms/color-ui`, Layout's inspection overlays, and `axioms-site`'s 4-lens `Structure / Focus / Agent` bar should lift up into a unified cross-pillar `@design-axioms/devtools` / `@design-axioms/ui` package.

## Future Possibilities

- **Pass 3 Color instruments in `@design-axioms/color-ui`:** Port `TaperCurve`, `SurfaceMap`, `PreferencesPreview`, rewritten WCAG-clean `ValidityGrid`, and rewritten WCAG-clean `PaletteGrid` as Lit components in `@design-axioms/color-ui` sharing the same `ThemeController`.
- **Cross-pillar `@design-axioms/devtools` / `@design-axioms/ui`:** Once integrated docs across Color, Layout, and Interaction clarify the shared cross-pillar surface, lift the polished cross-pillar UI (unified environment popover, multi-pillar token pills, and `Structure / Focus / Agent` inspection lenses) into a single consumer-facing package.
