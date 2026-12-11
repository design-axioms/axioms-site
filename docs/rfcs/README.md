# Axiomatic Site RFCs

This directory tracks durable architectural and contract decisions for the unified `axioms.design` site and its shared cross-pillar UI layer. Everyday present-tense truth lives in [docs/canon/](../canon/README.md) alongside [MANIFESTO.md](../MANIFESTO.md) and [WEB-NATIVE-ARCHITECTURE.md](../WEB-NATIVE-ARCHITECTURE.md).

## Current Epic

- **`0001-shared-ui-kit.md` (`3→4`):** Observe `@design-axioms/color-ui` in live use on `axioms.design` (and across Pass 3 Color docs) before freezing to `recommended`.
- **`0002-color-migration-and-cutover.md` (`2→3`):** Implement Stage 3A–3C: port Color's 6 interactive instruments and static compilers into `@design-axioms/color-ui`, mount Color docs and nested API under `axioms.design`, enable `typebook vercel-output` live type unfolding, cut `color.axioms.design` and `layout.axioms.design` over via 308 redirects, and retire VitePress/Vue 3.

## Architecture Map

- **Shared UI & Theme Controls:**
  - [RFC 0001: `@design-axioms/color-ui` — Shared Static Token Kit and Lazy Lit Environment Popover](0001-shared-ui-kit.md) (`stage: available`; canon in [docs/canon/color-ui.md](../canon/color-ui.md)) — static Light-DOM token/badge HTML+CSS contract and lazy Lit `<axm-theme-popover>` over one singleton `ReactiveTheme` controller.
- **Pillar Consolidation & Cutover:**
  - [RFC 0002: Color Migration, Interactive Instruments, Live Type Unfolding, and Subdomain Cutovers](0002-color-migration-and-cutover.md) (`stage: accepted`) — brings `axiomatic-color` onto `axioms.design/color/**`, ports its interactive instruments to `@design-axioms/color-ui`, enables `typebook vercel-output`, and retires VitePress/Vue 3.
