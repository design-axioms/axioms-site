# Axiomatic Site RFCs

This directory tracks durable architectural and contract decisions for the unified `axioms.design` site and its shared cross-pillar UI layer. Everyday present-tense truth lives in [docs/canon/](../canon/README.md) alongside [MANIFESTO.md](../MANIFESTO.md) and [WEB-NATIVE-ARCHITECTURE.md](../WEB-NATIVE-ARCHITECTURE.md).

## Current Epic

- **`0002-color-migration-and-cutover.md` (`3→4`):** Observe live type unfolding (`typebook vercel-output`), the six `@design-axioms/color-ui` instruments, and the `color.axioms.design` / `layout.axioms.design` `308` cutovers in production before freezing to `recommended`.

## Architecture Map

- **Shared UI & Theme Controls:**
  - [RFC 0001: `@design-axioms/color-ui` — Shared Static Token Kit and Lazy Lit Environment Popover](0001-shared-ui-kit.md) (`stage: recommended`; canon in [docs/canon/color-ui.md](../canon/color-ui.md)) — static Light-DOM token/badge HTML+CSS contract, zero-solver `./theme-store`, and lazy Lit `<axm-theme-popover>` over one singleton `ReactiveTheme` controller.
- **Pillar Consolidation & Cutover:**
  - [RFC 0002: Color Migration, Interactive Instruments, Live Type Unfolding, and Subdomain Cutovers](0002-color-migration-and-cutover.md) (`stage: available`; canon in [docs/canon/README.md](../canon/README.md) and [docs/canon/color-ui.md](../canon/color-ui.md)) — mounted `axiomatic-color` under `axioms.design/color/**`, ported its 6 interactive instruments to `@design-axioms/color-ui`, enabled `typebook vercel-output`, cut over `color.axioms.design` and `layout.axioms.design` via `308` redirects, and retired VitePress/Vue 3.
- **Cross-Org Feature Stability & DevTools:**
  - [RFC 0003: Cross-Org Feature Stability Channels and `@design-axioms/devtools`](0003-feature-flags-and-devtools.md) (`stage: proposal`) — Rust/Ember-style tri-state `features.json` + `stable`/`nightly` channels (`@design-axioms/features`), Typebook `@experimental` docs flagging, and `@design-axioms/devtools` v0 + 5 nightly experimental checks.
