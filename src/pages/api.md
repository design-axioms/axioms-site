---
title: API Reference
navigationTitle: API Overview
permalink: /api/index.html
layout: reader
section: api
category: API
---

# API Reference

Package-scoped TypeScript API documentation generated directly from the published source entry points of Axiomatic's packages, paired with the full source explorer.

## Layout (`@design-axioms/layout`)

Intrinsic responsive layout primitives, DOM-preserving overflow admission, and proportional inline breaking:

- **[Layout](/modules/layout.html)** (`@design-axioms/layout`) — `<axiomatic-layout>`, `defineAxiomaticLayout()`, `registerAuthoredComposition()`, `Stack`, `Shelf`, `Switcher`, `PairList`, and `Shell`.
- **[Layout · More](/modules/layout/more.html)** (`@design-axioms/layout/more`) — `installMore()` for native `popover="auto"` overflow rows using `ParentNode.moveBefore()` where available.
- **[Layout · Inline](/modules/layout/inline.html)** (`@design-axioms/layout/inline`) — `installInline()` for proportional and monospace Wadler-Lindig inline breaking without DOM text mutation.

## Interaction (`@design-axioms/interaction`)

Dev-time read-only interaction auditing for Playwright and in-browser snapshots (0 KB client runtime):

- **[Interaction](/modules/interaction.html)** (`@design-axioms/interaction`) — combined package entry point re-exporting both the Playwright harness and browser snapshot auditor.
- **[Interaction · Playwright](/modules/interaction/playwright.html)** (`@design-axioms/interaction/playwright`) — Node-side `audit(page, options)` runner for Layer 1a static checks and Layer 1b behavioral probes.
- **[Interaction · Auditor](/modules/interaction/auditor.html)** (`@design-axioms/interaction/auditor`) — zero-mutation browser snapshot API (`auditSnapshot`, `serializeAuditSnapshot`, `buildAgentYaml`, `AUDIT_RULES`).

## Color (`@design-axioms/color`)

Constraint-solved perceptual contrast, `light-dark()` surfaces, and Lit color instruments:

- **[Color](/modules/color.html)** (`@design-axioms/color`) — `solve()`, `generateCSS()`, `contrastForPair()`, `DEFAULT_CONFIG`, and surface/grade/border types.
- **[Color · Browser](/modules/color/browser.html)** (`@design-axioms/color/browser`) — `createReactiveTheme()`, `createThemeBuilder()`, `formatOklchHex()`, and `parseKeyColor()`.
- **[Color · UI](/modules/color/ui.html)** (`@design-axioms/color-ui`) — static Light-DOM token pills, APCA contrast badges, lazy Lit `<axm-theme-popover>`, and interactive Color instruments.

## Source Explorer

- **[Browse published source files](/files/index.html)** — inspect the TypeScript modules directly with cross-referenced symbol definitions.
