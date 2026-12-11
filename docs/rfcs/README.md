# Axiomatic Site RFCs

This directory tracks durable architectural and contract decisions for the unified `axioms.design` site and its shared cross-pillar UI layer. Everyday present-tense truth lives in [docs/canon/](../canon/README.md) alongside [MANIFESTO.md](../MANIFESTO.md) and [WEB-NATIVE-ARCHITECTURE.md](../WEB-NATIVE-ARCHITECTURE.md).

## Current Epic

- **`0001-shared-ui-kit.md` (`3→4`):** Observe `@design-axioms/color-ui` in live use on `axioms.design` (and across Pass 3 Color docs) before freezing to `recommended`.

## Next Epic

- **Pass 3 — Color Migration & Final Cutover:** Migrate `axiomatic-color`'s 14 docs, TypeScript API, and 5 interactive instruments onto Typebook/Lit, enable `typebook vercel-output` live type unfolding, and cut `color.axioms.design` and `layout.axioms.design` over via `308` redirects.

## Architecture Map

- **Shared UI & Theme Controls:**
  - [RFC 0001: `@design-axioms/color-ui` — Shared Static Token Kit and Lazy Lit Environment Popover](0001-shared-ui-kit.md) (`stage: available`; canon in [docs/canon/color-ui.md](../canon/color-ui.md)) — static Light-DOM token/badge HTML+CSS contract and lazy Lit `<axm-theme-popover>` over one singleton `ReactiveTheme` controller.
