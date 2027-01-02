---
title: API Reference
navigationTitle: API Overview
permalink: /api/index.html
layout: reader
section: api
category: API
---

# API Reference

TypeScript API documentation generated from the published entry points of Axiomatic's packages, with live type unfolding and a cross-referenced source explorer.

## Color

Constraint-solved perceptual contrast, `light-dark()` surfaces, and Light-DOM color UI.

- **[Color](/modules/color.html)** (`@design-axioms/color` · _Build-time / pure JS_) — Core APCA contrast solver (`solve()`, `generateCSS()`, `generateHTML()`, `DEFAULT_CONFIG`), perceptual contrast math (`contrastForPair()`, `parseKeyColor()`, `formatOklchHex()`), and solver configuration types.
- **[Color · Browser](/modules/color/browser.html)** (`@design-axioms/color/browser` · _Browser runtime_) — Live stylesheet adoption (`createReactiveTheme()`, `createThemeBuilder()`, `getSystemStyleSheet()`) for interactive theme exploration.
- **[Color · UI](/modules/color/ui.html)** (`@design-axioms/color-ui` · _0 KB static kit + lazy Lit_) — Build-time Light-DOM token pills and APCA contrast badges, the zero-solver `./theme-store` singleton, lazy `<axm-theme-popover>`, and the six interactive Color instruments.

## Layout

Intrinsic responsive layout primitives, DOM-preserving overflow admission, and proportional inline breaking.

- **[Layout](/modules/layout.html)** (`@design-axioms/layout` · _Pure CSS + tiny shared observer_) — `<axiomatic-layout>`, `defineAxiomaticLayout()`, and `registerAuthoredComposition()` coordinating the six core primitives (`Stack`, `Shelf`, `Cluster`, `Switcher`, `Grid`, `PairList`) plus `Shell`.
- **[Layout · More](/modules/layout/more.html)** (`@design-axioms/layout/more` · _Optional overflow module_) — `installMore()` for native `popover="auto"` overflow rows using `ParentNode.moveBefore()` where available.
- **[Layout · Inline](/modules/layout/inline.html)** (`@design-axioms/layout/inline` · _Optional inline module_) — `installInline()` for proportional and monospace Wadler-Lindig inline breaking without DOM text mutation.
- **[Layout · Scroll](/modules/layout/scroll.html)** (`@design-axioms/layout/scroll` · _Keyboard scrollport bridge_) — `<axiomatic-scroll>` and `registerScrollable()` for keyboard-reachable overflowing CSS scrollports across Chromium, Firefox, and WebKit.

## Interaction

Dev-time read-only interaction auditing for Playwright and in-browser snapshots (_0 KB production runtime_).

- **[Interaction](/modules/interaction.html)** (`@design-axioms/interaction`) — Combined package entry point re-exporting both the Playwright harness and the browser snapshot auditor.
- **[Interaction · Playwright](/modules/interaction/playwright.html)** (`@design-axioms/interaction/playwright` · _Node / test runner_) — `audit(page, options)` for Layer 1a static invariants and Layer 1b resize, close-request, and focus-return probes.
- **[Interaction · Auditor](/modules/interaction/auditor.html)** (`@design-axioms/interaction/auditor` · _Read-only browser snapshot_) — Zero-mutation snapshot and geometry helpers (`auditSnapshot()`, `computeTargetSeparation()`, `wcag258CircleCollides()`, `buildAgentYaml()`, `AUDIT_RULES`).

## DevTools & Feature Channels

Cross-pillar auditing (DevTools) and build-time feature-channel stripping (Features), with _0 KB production runtime_.

- **[DevTools](/modules/devtools.html)** (`@design-axioms/devtools` · _Browser-injectable audit engine_) — Read-only `runEngineAudit()` checks (`checkOverflow()`, `checkZoomReadiness()`, `checkLayoutAndGaps()`, `checkInteraction()`) and the unified `DevtoolsFinding` / `CheckStatus` contract.
- **[DevTools · Playwright](/modules/devtools/playwright.html)** (`@design-axioms/devtools/playwright` · _Node / test runner_) — `auditPage()` and `auditUrl()` across `DEFAULT_VIEWPORTS` (desktop, split, tablet, coarse-pointer mobile, and `200%` zoom) with path-independence latch and `ResizeObserver` loop checks.
- **[DevTools · Overlay](/modules/devtools/overlay.html)** (`@design-axioms/devtools/overlay` · _Zero-dependency Shadow DOM_) — Live in-browser `<axm-devtools>` inspector (`defineAxiomaticDevtools()`, `mountAxiomaticDevtools()`) rendering exact bounding-box highlights for findings and live `[data-axm]` layout groups.
- **[Features](/modules/features.html)** (`@design-axioms/features` · _Build-time manifest compiler_) — Ordered-channel `features.json` (`schemaVersion: 2`: `off < nightly < alpha < beta < stable`) validator (`validateManifest()`, `loadManifest()`, `resolveChannelFlags()`, `esbuildDefines()`) enforcing physical stripping of lower-channel features from higher-channel builds.

## Source Explorer & Labs

- **[Browse published source files](/files/index.html)** — Inspect the TypeScript modules directly with live type inspection and cross-referenced symbol definitions.
- **[HTML: The Good Parts](/elements/index.html)** — Stage 1 RFC 0004 interactive lab for `@design-axioms/elements` (provisional Light-DOM contracts; not yet a published TypeScript package).
- **[Nightly experiments](/nightly/index.html)** — Cross-organization catalog of nightly-only feature flags (`AXM_*`) that are physically absent from stable builds.
