# Axiomatic Site RFCs

This directory tracks durable architectural and contract decisions for the unified `axioms.design` site and its shared cross-pillar UI layer. Everyday present-tense truth lives in [docs/canon/](../canon/README.md) alongside [MANIFESTO.md](../MANIFESTO.md) and [WEB-NATIVE-ARCHITECTURE.md](../WEB-NATIVE-ARCHITECTURE.md).

## Current Epic

- **`0003-feature-flags-and-devtools.md` (`3→4`):** Soak `@design-axioms/devtools` (`auditPage`, `<axm-devtools>`, `AXM_DEVTOOLS_SIBLING_COHERENCE` and `AXM_DEVTOOLS_FORCED_COLORS_STATE` on `alpha`) and complete calibration refinements for the 2 remaining `nightly` checks (`AXM_DEVTOOLS_STICKY_VIEWPORT` `#21`, `AXM_DEVTOOLS_OPTICAL_GROUPING` `#22`) across real apps (`axioms.design`, `daily`, `locald-dashboard`, `cut-studio`, `exo3/ui`) before freezing to `recommended`.

## Architecture Map

- **Shared UI & Theme Controls:**
  - [RFC 0001: `@design-axioms/color-ui` — Shared Static Token Kit and Lazy Lit Environment Popover](0001-shared-ui-kit.md) (`stage: recommended`; canon in [docs/canon/color-ui.md](../canon/color-ui.md)) — static Light-DOM token/badge HTML+CSS contract, zero-solver `./theme-store`, and lazy Lit `<axm-theme-popover>` over one singleton `ReactiveTheme` controller.
- **Pillar Consolidation & Cutover:**
  - [RFC 0002: Color Migration, Interactive Instruments, Live Type Unfolding, and Subdomain Cutovers](0002-color-migration-and-cutover.md) (`stage: recommended`; canon in [docs/canon/README.md](../canon/README.md) and [docs/canon/color-ui.md](../canon/color-ui.md)) — mounted `axiomatic-color` under `axioms.design/color/**`, ported its 6 interactive instruments to `@design-axioms/color-ui`, enabled `typebook vercel-output`, cut over `color.axioms.design` and `layout.axioms.design` via `308` redirects, and retired VitePress/Vue 3.
- **Cross-Org Feature Stability & DevTools:**
  - [RFC 0003: Cross-Org Feature Stability Channels and `@design-axioms/devtools`](0003-feature-flags-and-devtools.md) (`stage: available`; canon in [docs/canon/README.md](../canon/README.md)) — ordered-channel `features.json` (`schemaVersion: 2`: `off < nightly < alpha < beta < stable`, future `lts` soak) via `@design-axioms/features`, `/nightly/` catalog backed by `pillars/devtools`, and `@design-axioms/devtools` (`engine`, `playwright`, Shadow DOM `<axm-devtools>` overlay, 2 `alpha` checks, and 2 `nightly` checks).
