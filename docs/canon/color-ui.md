# Color UI Contract (`@design-axioms/color-ui`)

`@design-axioms/color-ui` (`packages/ui` in `design-axioms/axiomatic-color`, currently `0.1.0-alpha.1`) owns the reusable Color UI primitives consumed by `axioms-site` and `axiomatic-color` documentation. `@design-axioms/color` core remains zero-UI-framework.

## Static Light-DOM Token Pills and APCA Badges

- **Exports:** `@design-axioms/color-ui/tokens` (pure TypeScript, zero `lit` imports, safe in Node build scripts and browsers) and `@design-axioms/color-ui/tokens.css` (scoped inside `@layer axm.site.instruments`).
- **Build-time compilation:** `axioms-site` compiles `<code data-token="...">` in editorial Markdown into static Light-DOM `.axm-token-pill` HTML during `scripts/assemble-pillars.ts` (keeping Layout and Interaction pill marks local to `axioms-site`). `compileColorDocMarkup()` compiles `<Token name="..." />` and `<ApcaBadge ... />` tags for Color docs while skipping fenced code blocks.
- **Zero runtime hydration:** Static prose pages ship 0 KB of pill or badge JavaScript. Color pills wear their real `@design-axioms/color` classes (`.surface-*`, `.hue-*`, `.text-*`, `.border-*`) so light/dark, High Contrast, and Forced Colors transitions happen purely in CSS.
- **Accessibility:** Decorative previews (`.axm-token-glyph`, `.axm-token-swatch`, `.axm-token-dot`, `.apca-icon`) carry `aria-hidden="true"`. `.apca-met`, `.apca-close`, `.apca-unmet`, and `.apca-info` use `light-dark()` contrast and explicit `CanvasText` / `currentColor` borders under `@media (forced-colors: active)` and `.fc-simulate`.

## Lazy Lit `<axm-theme-popover>` and Singleton Controller

- **Exports:** `@design-axioms/color-ui/theme-controller`, `@design-axioms/color-ui/theme-popover`, and `@design-axioms/color-ui/theme-popover.css` (`@layer axm.site.instruments`).
- **Typebook slot integration:** Pages with live color specimens (`/`, `/why/`, and `/color/**`) declare `environmentControl: assets/env-control.js` in frontmatter. On the first `beforetoggle` open of `#theme-menu` (or on load when `sessionStorage` holds custom Brand/Accent values), `assets/env-control.js` mounts Light-DOM `<axm-theme-popover>` into `[data-environment-slot]` via `mountEnvironmentControl(slot, { controller })`.
- **Zero-cost on non-specimen pages:** Pages without `environmentControl` (`/manifesto/`, `/architecture/`, `/layout/**`, `/interaction/**`, `/api/**`, `/interaction/rig/`) load 0 KB of `lit` and 0 KB of `@design-axioms/color/browser`.
- **Single reactive stylesheet:** `initReactiveThemeController()` manages one singleton `ReactiveTheme` sheet (`layer: "axm"`, `hc-simulate`, `fc-simulate`) synced with Typebook's `localStorage["reader-theme"]`, `document.documentElement.dataset.theme`, and `input[name="reader-theme"]`.
- **Controls and invariants:** Brand and Accent `<details>` disclosures keep `<summary>` free of interactive controls and place Hue/Chroma `<input type="range">` sliders, a validated hex `<input type="text">` (`aria-invalid`), and `aria-pressed` preset buttons inside each disclosure body. Contrast simulation uses native `<input type="radio">` (`Default`, `High contrast`, `Forced colors`), and `Reset` stays visible with `aria-disabled="true"` when unmodified plus a polite `role="status"` announcement. Native `#theme-menu` `popover="auto"` owns dismissal and conditional focus restoration with zero manual `Escape` listeners.
