# Axiomatic Site RFCs

This directory tracks durable architectural and contract decisions for the unified `axioms.design` site and its shared cross-pillar UI layer. Everyday present-tense truth lives in [docs/canon/](../canon/README.md) alongside [MANIFESTO.md](../MANIFESTO.md) and [WEB-NATIVE-ARCHITECTURE.md](../WEB-NATIVE-ARCHITECTURE.md).

## Current Epic

- **`0001-shared-ui-kit.md` (`2→3`):** Implement `@design-axioms/color-ui` (`packages/ui` in `axiomatic-color`) and adopt it in `axioms-site` (build-time static token/APCA compilation + lazy Lit `<axm-theme-popover>` inside `[data-environment-slot]`), verified across Chromium, Firefox, and WebKit.

## Next Epic

- **Pass 3 — Color Migration & Final Cutover:** Migrate `axiomatic-color`'s 14 docs, TypeScript API, and 5 interactive instruments onto Typebook/Lit, enable `typebook vercel-output` live type unfolding, and cut `color.axioms.design` and `layout.axioms.design` over via `308` redirects.

## Architecture Map

- **Shared UI & Theme Controls:**
  - [RFC 0001: `@design-axioms/color-ui` — Shared Static Token Kit and Lazy Lit Environment Popover](0001-shared-ui-kit.md) (`stage: accepted`) — static Light-DOM token/badge HTML+CSS contract and lazy Lit `<axm-theme-popover>` over one singleton `ReactiveTheme` controller.
