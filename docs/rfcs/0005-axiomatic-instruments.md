---
stage: available
---

# RFC 0005: Axiomatic Instruments (`@design-axioms/instruments`)

## Summary

Create a new repository, `design-axioms/axiomatic-instruments`, publishing **`@design-axioms/instruments`**: a package of domain-blind reading, inspection, and live specimen surfaces built on Axiomatic's `--axm-*` solved token contract. Present-tense reference truth now lives in [docs/canon/instruments.md](../canon/instruments.md).

It brings five existing surfaces under one roof: the JSON and prose-diff viewers from `vercel-labs/typebook`, the inline token pills, APCA badges, theme store, and `<axm-theme-popover>` from `@design-axioms/color-ui`, the width controls from `@design-axioms/layout` docs, the proof frames from `@design-axioms/interaction` docs, and the specimen frames and 4-lens inspection bars from `axioms-site`.

Every instrument targets two hosts from day one: static technical documentation (with a 0 KB static HTML floor for inline tokens and badges) and live debug dashboards, including non-Axiomatic Next.js and Tailwind apps bridged through `standalone.css`.

All Stage 1→2 and Stage 2 calibration items are now built and verified across `@design-axioms/instruments`, `@design-axioms/color-ui`, `vercel-labs/typebook`, and `design-axioms/axioms-site`, including solved `@design-axioms/color@0.1.0-beta.1` state and semantic diff tokens, the dedicated `./specimen-frame` same-origin iframe subpath, and a 6-rule authoring canon calibrated through 4 clean-room fresh-agent trials. Stage 3 observation tracks real-use fit before freezing as Stage 4.

```html
<!-- 1. Static technical documentation: 0 KB inline token pill + Light-DOM specimen frame
        wrapping authored HTML + declarative JSON evidence viewer -->
<p>
  Every top-layer panel wears
  <span class="axm-token-pill axm-token-surface surface-raised border-decorative">
    <code class="text-high">.surface-raised</code>
  </span>
  and a live interactive edge.
</p>

<axm-specimen width="680" lenses="normal,structure,focus,agent">
  <div class="axm-specimen-stage">
    <axm-popover>
      <button type="button" popovertarget="r7-actions">API actions</button>
      <div id="r7-actions" popover="auto" class="surface-raised text-strong border-interactive">
        …
      </div>
    </axm-popover>
  </div>
</axm-specimen>

<axm-json label="Observed focus trace" data-epistemic="illustrative">
  <script type="application/json">
    { "activeLabel": "button \"API actions\"", "showingPopover": "#r7-actions" }
  </script>
</axm-json>
```

```ts
// 2. Live debug dashboard (or Next.js/Tailwind host importing standalone.css):
//    the exact same viewers bind reactive properties and host disclosure controls
import "@design-axioms/instruments/standalone.css";
import "@design-axioms/instruments/json";
import "@design-axioms/instruments/prose";
import { evidenceReaders } from "@design-axioms/instruments/json";

jsonViewer.identity = snapshot.id;
jsonViewer.value = snapshot.telemetry;

proseViewer.previous = snapshot.beforeSummary;
proseViewer.text = snapshot.afterSummary;

const anyExpanded = evidenceReaders(panel).some((r) => r.hasExpandedDetails);
```

## Motivation

Technical documentation and operational debug views keep needing the same handful of inspection surfaces: a JSON viewer that handles long tokens and nested JSON strings without breaking layout, a word- and block-level prose diff, inline token pills and APCA badges, and a live specimen frame where a reader can drag width, flip contrast regimes, and watch focus move.

Right now those surfaces are split across five places with incompatible styling, DOM models, and host assumptions:

| Current home | What lives there | Why it breaks down |
| :--- | :--- | :--- |
| `vercel-labs/typebook` (`@typebook/json`, `@typebook/prose`) | Lit Shadow-DOM JSON and prose-diff readers with pure formatting/diff modules and an `EvidenceReader` protocol | Marked `"private": true`, so other repos cannot install them. Styled with hardcoded `--typebook-evidence-*` hex fallbacks that ignore Axiomatic Atmosphere, High Contrast, and Forced Colors. |
| `@design-axioms/color-ui` | 0 KB static token pills, APCA badges, `./theme-store`, and lazy `<axm-theme-popover>` alongside six Color math plots | Bundles generic cross-pillar controls into a Color-specific package under `@layer axm.site.instruments` (a split [RFC 0001](0001-shared-ui-kit.md) anticipated). |
| `@design-axioms/layout` docs | Pointer-and-numeric width dial (`width-control.ts`), declaration source panel, and layout readouts | Trapped in documentation-local scripts that other pillars and apps cannot import. |
| `@design-axioms/interaction` docs | Proof container (`.axm-proof`), segmented radios, and dismiss/explore/focus proofs | Duplicates framing and segmented-control styling already written separately in Color UI and `axioms-site`. |
| `design-axioms/axioms-site` | Specimen frames, width dials, 4-lens inspection bar (`As seen` / `Structure` / `Focus` / `Agent`), and `/elements/` telemetry harness | Rebuilds specimen chrome as site-local glue right when [RFC 0004](0004-web-native-elements.md) needs a reusable specimen frame for *HTML: The Good Parts*. |

Other repositories want these exact same tools: Typebook's own docs, Vercel Labs projects like ASEC on Next.js and Tailwind, and operational tools (`workbench`, `daily`, `locald-dashboard`, `exo3/ui`).

Embedding them across those stacks exposes a real technical snag. A Light-DOM data viewer gets wrecked by unlayered Tailwind `.prose` rules or fights React and Svelte reconcilers. An unbridged Shadow-DOM component ignores host dark mode, High Contrast, and Forced Colors. Consolidating these surfaces into one domain-blind Axiomatic package solves both the duplication and the theming bridge in one place.

## Guide-Level Explanation

### Scope: Floor Primitives, Instruments, and App Views

Axiomatic now has two distinct UI layers inside `design-axioms/`, with a firm boundary keeping application-specific views out of the organization:

- **Platform-floor primitives (`@design-axioms/elements`, [RFC 0004](0004-web-native-elements.md)):** The 5-gate web-native floor of Light-DOM `<axm-*>` relation hosts (`<axm-popover>`, `<axm-choice>`) and `@layer axm.elements` native leaf CSS contracts, kept minimal and sunsettable as browsers converge.
- **Domain-blind instruments (`@design-axioms/instruments`, this RFC):** Reading, inspection, and live specimen surfaces sitting above Color, Layout, and Elements. A JSON tree, prose diff, token pill, APCA badge, regime switcher, width dial, lens bar, or specimen frame knows nothing about agents, shells, or build pipelines; it works the same way in a docs page and a debug pane.
- **Domain-specific application views (outside `design-axioms/`):** Protocol turn timelines, shell anatomy diagrams, agent trace cards, and product workflows stay in the application repos that own those domains.

Existing tooling packages keep tight roles alongside this layer. `@design-axioms/color-ui` retains only Color's six math plots (`<axm-taper-curve>`, `<axm-palette-grid>`, `<axm-validity-grid>`, `<axm-surface-map>`, `<axm-surface-tile>`, `<axm-preferences-preview>`) and Color's build-time doc compilers. `@design-axioms/devtools` ([RFC 0003](0003-feature-flags-and-devtools.md)) retains the read-only audit engine, Playwright/CLI runner, and host-injected `<axm-devtools>` overlay.

### DOM Model: Splitting Light DOM and Shadow DOM Over `--axm-*`

Earlier Axiomatic RFCs used Light DOM for author UI and Shadow DOM only for `<axm-devtools>`. Across these five instrument sources, however, there are two genuinely different kinds of components that behave badly if forced into a single DOM model.

**Prose-inline and content-wrapping instruments stay in Model A Light DOM**, styled inside `@layer axm.instruments` with Baseline donut `@scope` (`@scope (.axm-specimen) to (.axm-specimen-stage)`). Token pills, status and APCA badges, `<axm-theme-popover>`, specimen frames, width dials, and lens bars either sit inline with prose or wrap authored HTML. Light DOM keeps static pills and badges at 0 KB of JavaScript, lets Color `.surface-*` and Layout primitives flow straight into the specimen stage, and preserves native `<label for>`, `commandfor`, anchors, and form participation.

**Opaque data-in viewers use Shadow DOM**, sharing one adopted `evidenceStyles` stylesheet that reads inherited `--axm-*` custom properties and `color-scheme`. `<axm-json>` and `<axm-prose>` never slot arbitrary authored HTML; their inputs are JS objects, strings, or `<script type="application/json">` payloads, and they manage dense internal trees (`ResizeObserver`-fitted rows, lazy `<details>`, copy feedback). Shadow DOM shields those trees from Tailwind `.prose` rules and React/Svelte reconcilers, while inherited `--axm-*` tokens and `color-scheme` keep them responding live to light/dark mode, Brand/Accent Atmosphere, High Contrast, and Forced Colors.

This extends [WEB-NATIVE-ARCHITECTURE.md](../WEB-NATIVE-ARCHITECTURE.md) Axiom 6.3 conditionally: opaque data-in viewers (with no authored HTML slots, form controls, or Layout children) share the Shadow-DOM carve-out alongside host-injected audit overlays, backed by cross-engine Forced Colors and simulation verification.

Both halves share two structural habits. First, pure DOM-free formatting and diff modules live in zero-Lit subpaths so Node build pipelines and SSR servers can emit static HTML with zero client runtime. Second, one `--axm-*` token contract replaces `--typebook-evidence-*`: Axiomatic hosts supply live solved tokens automatically, while external Next.js or Tailwind hosts import `@design-axioms/instruments/standalone.css`, a small build-generated stylesheet defining pre-solved `:root` tokens, Forced Colors mappings, and a `.dark { color-scheme: dark; }` rule.

### Running Scenario: A "Before → After" Inspection Page

This walkthrough uses [RFC 0004](0004-web-native-elements.md)'s service-row specimen (`src/elements-specimen.ts`) alongside Typebook's JSON and prose viewers to show how both DOM halves work across docs and dashboards.

#### 1. Inside a Static Technical Document

Suppose an author is writing an *HTML: The Good Parts* chapter on `axioms.design` (or a technical spec in Typebook or ASEC) showing why `<axm-popover>` leaves focus alone when a user clicks away onto a filter input.

In prose, `<code data-token=".surface-raised">` and `<code data-token=".border-interactive">` compile at build time via `@design-axioms/instruments/tokens` into static Light-DOM `.axm-token-pill` spans wearing `.surface-raised` and `.border-interactive`. Static reading pages ship 0 KB of JavaScript for pills and APCA badges.

Next, the author embeds a Light-DOM `<axm-specimen>` frame around the live service-row markup (or, when testing real viewport edge flips and media queries, a same-origin iframe synchronized through the same controller). The frame provides the width dial (range slider, numeric pixel field, and drag grip), the 4-lens bar (`As seen` / `Structure` / `Focus` / `Agent`), and a regime preview switch backed by `./theme-store`. Because the frame styles live inside `@scope (.axm-specimen) to (.axm-specimen-stage)` in `@layer axm.instruments`, chrome rules never touch the service row inside `.axm-specimen-stage`, while the service row inherits the page's Color surfaces and Layout primitives directly.

Below the specimen, the author displays the focus telemetry and the before-and-after behavioral summary in `<axm-json>` and `<axm-prose>`. In static HTML or Markdown, both accept declarative `<script type="application/json">` payloads. When zero-JS readability matters, the author includes a sibling Light-DOM fallback (such as `<pre>`) inside the tag; before custom-element upgrade, the browser renders the fallback and hides `<script>`, and once Shadow DOM attaches, the unslotted fallback disappears without layout churn. Until live interaction happens, the initial snapshot carries `data-epistemic="illustrative"` so static sample data is never mistaken for live telemetry:

```html
<axm-json label="Focus telemetry" data-epistemic="illustrative">
  <script type="application/json">
    {
      "activeLabel": "input \"Filter services\"",
      "showingPopover": null,
      "openDialog": null,
      "lastEvent": "toggle (closed) on #r1-actions",
      "matchedStates": [":focus-visible", ":checked"]
    }
  </script>
  <pre>{"activeLabel": "input \"Filter services\"", "showingPopover": null}</pre>
</axm-json>

<axm-prose data-epistemic="illustrative">
  <script type="application/json">
    {
      "previous": "On toggle -> closed, force focus back onto the trigger whenever document.activeElement === document.body.",
      "text": "On pointer light-dismiss onto Filter services, leave focus where the user clicked. Only restore focus on Escape, hidePopover(), or invoker toggle while focus remains inside the panel."
    }
  </script>
</axm-prose>
```

When the reader clicks "Filter services" in the live specimen above, the page controller updates `jsonViewer.value` with the new `SpecimenStateMessage` and flips `data-epistemic` to `"observed"`.

#### 2. Inside a Live Debug Dashboard (Including a Tailwind Host)

Mount the same `<axm-json>` and `<axm-prose>` viewers inside an operational debugger such as `locald-dashboard`, `workbench`, or a Next.js and Tailwind ASEC inspector pane, with no static build step and no `@design-axioms/color` stylesheet on the page.

The host imports `@design-axioms/instruments/standalone.css` once at the app root, loads `/json` and `/prose`, and sets reactive JavaScript properties directly:

```ts
jsonEl.identity = run.id;
jsonEl.label = "Audit payload";
jsonEl.value = run.payload;

proseEl.previous = run.baselineSummary;
proseEl.text = run.currentSummary;
```

Changing `identity` resets per-collection expansion state when the operator switches runs while keeping expansion state intact across live polls of the same run. Long strings that hold embedded JSON documents get an automatic `Show original text` / `Show as JSON` toggle from `structuredString()`. When multiple cards expand nested collections, the host calls `evidenceReaders(container)` and listens for the composed `evidence-toggle` event to drive a single "Collapse all details" button without piercing any shadow root.

#### 3. Edge Cases and Failure Modes

**Light-DOM `<axm-specimen>` inside Tailwind `.prose`:** Donut `@scope (.axm-specimen) to (.axm-specimen-stage)` stops chrome styles from leaking into the stage, and `@layer axm.instruments` keeps specificity low. Unlayered `.prose` rules still beat layered rules in CSS, so Tailwind Typography hosts must wrap Light-DOM specimens in `.not-prose` (or layer `.prose` below `axm.instruments`). Opaque `<axm-json>` and `<axm-prose>` viewers inside `.prose` need no `.not-prose` wrapper because Shadow DOM blocks descendant selectors outright.

**Dark-class-only Tailwind hosts:** Many Next.js and Tailwind apps toggle dark mode with `.dark` on `<html>` without setting `color-scheme: dark`. Because solved `--axm-*` tokens rely on `light-dark()`, an unbridged Shadow-DOM viewer would stay stuck in light mode on a dark page. `@design-axioms/instruments/standalone.css` ships `.dark, [data-theme="dark"] { color-scheme: dark; }` (and `[data-theme="light"] { color-scheme: light; }`) so `light-dark()` resolves accurately across every shadow root.

**Live telemetry vs. static fixtures ([WEB-NATIVE-ARCHITECTURE.md](../WEB-NATIVE-ARCHITECTURE.md) Axiom 7):** A styled `<axm-json>` card under a specimen makes it easy to mistake a hardcoded fixture for live telemetry, or a `.fc-simulate` preview for real OS `forced-colors: active`. Marking instruments with `data-epistemic="observed" | "simulated" | "illustrative"` keeps that distinction explicit in both markup and captions.

## Reference-Level Explanation

### Settled Decisions vs. Stage 3 Observation

| Status | Choice | Rationale / Evidence |
| :--- | :--- | :--- |
| **Committed** | Strictly domain-blind scope | Works identically in docs and debug dashboards; domain-specific widgets stay outside `design-axioms/`. |
| **Committed** | Home in `design-axioms/axiomatic-instruments` | Avoids split-brain between `axioms.design`/pillar docs and external consumers (`typebook`, `workbench`, `daily`, `locald`, `exo3`, ASEC). |
| **Committed** | Unified consolidation boundary | Graduated `@typebook/json`, `@typebook/prose`, generic `color-ui` controls, and pillar specimen glue (adopted in `axiomatic-color#52`, `vercel-labs/typebook#28`, and `axioms-site#50`). |
| **Committed** | Name & license: `@design-axioms/instruments` (`Apache-2.0`) | Matches Axiomatic vocabulary ([RFC 0001](0001-shared-ui-kit.md), [RFC 0002](0002-color-migration-and-cutover.md)) and `vercel-labs/typebook`'s `Apache-2.0` license; avoids `ui` widget-kit gravity ([RFC 0004](0004-web-native-elements.md)). |
| **Verified** | Split-DOM over one `--axm-*` token contract + `standalone.css` | Passed 3-engine Playwright verification across Chromium, Firefox, and WebKit for Forced Colors, `.hc-simulate`/`.fc-simulate`, Tailwind `.prose`, and `@design-axioms/color@0.1.0-beta.1` state & semantic diff tokens. |
| **Calibrated** | Dual-surface authoring contract + 6-rule authoring canon | Validated via 4-run clean-room fresh-agent trials across docs and debug-dashboard prompts; distilled into [docs/canon/instruments.md](../canon/instruments.md). |
| **Provisional (Stage 3 check)** | Dedicated `./specimen-frame` subpath for same-origin iframes | Keeps inline `<axm-specimen>` free of `postMessage` code while sharing one typed command/telemetry protocol; observe in Stage 3 (especially once `/elements/` consumes it) to verify the split preserves one coherent specimen story. |

### Shipped v0 Package Layout and Subpath Exports

`@design-axioms/instruments` is a single ES module package with strict dependency separation between pure static subpaths and interactive Lit subpaths. Importing any pure or CSS subpath pulls 0 KB of `lit` and 0 KB of `@design-axioms/color/browser`, and inline `./specimen` pulls 0 KB of iframe `postMessage` code (enforced in `tests/invariants.test.ts`):

| Subpath | Runtime Deps | DOM Model | Responsibility |
| :--- | :--- | :--- | :--- |
| `@design-axioms/instruments/tokens` | Zero (pure TS) | Light DOM (HTML string + DOM builders) | `classifyColorToken`, `renderTokenPillHtml`, `createTokenPill`, `renderApcaBadgeHtml`, `renderApcaBadge`, Markdown compiler helpers (graduated from `@design-axioms/color-ui/tokens`). |
| `@design-axioms/instruments/tokens.css` | CSS only | Light DOM (`@layer axm.instruments`) | Static styles for `.axm-token-pill` and `.apca-badge` / status badges, including Forced Colors edges and `--axm-*` fallbacks. |
| `@design-axioms/instruments/controls.css` | CSS only | Light DOM (`@layer axm.instruments`) | Segmented native `<input type="radio">` groups (`.segmented`, `.seg-radio`), `.sr-only`, `.mono`. |
| `@design-axioms/instruments/json` | `lit` | Shadow DOM (`adoptedStyleSheets`) | `<axm-json>` (`AxmJsonElement`), `EvidenceReader` protocol (`evidenceReaders`, `visibleEvidenceReader`); pure helpers also live at `./json/presentation` and `./json/structured-string`. |
| `@design-axioms/instruments/prose` | `lit` | Shadow DOM (`adoptedStyleSheets`) | `<axm-prose>` (`AxmProseElement`); pure helpers also live at `./prose/changes` and `./prose/reading`. |
| `@design-axioms/instruments/specimen` | Zero `lit` / zero `postMessage` | Light DOM | `<axm-specimen>` frame, width control (`widthControl`, `clampWidth`), 4-lens inspection bar, and `data-epistemic` badge. |
| `@design-axioms/instruments/specimen-frame` | Zero `lit` | Same-origin `<iframe>` bridge | `connectSpecimenFrame`, `createSpecimenIframeBridge`, `applySpecimenTheme`, `snapshotThemeStore` speaking `SpecimenCommandMessage` / `SpecimenStateMessage`. |
| `@design-axioms/instruments/specimen.css` | CSS only | Light DOM (`@layer axm.instruments` + donut `@scope`) | Specimen chrome isolated via donut `@scope`, width grip, lens bar, and `.axm-specimen-stage > iframe.axm-specimen-iframe` sizing. |
| `@design-axioms/instruments/theme-store` | Zero (pure TS) | None (DOM state store) | Zero-solver `createThemeStore` / `getThemeStore` managing `scheme`, `regime` (`.hc-simulate`, `.fc-simulate`), and custom Brand/Accent persistence. |
| `@design-axioms/instruments/theme` & `./theme.css` | `lit` + lazy `@design-axioms/color/browser` | Light DOM | Lazy `<axm-theme-popover>`, `mountEnvironmentControl`, and `ReactiveThemeController` (graduated from `@design-axioms/color-ui`). |
| `@design-axioms/instruments/standalone.css` | CSS only | Host root bridge | Build-generated from `@design-axioms/color`: pre-solved `--axm-*` tokens (including solved state & semantic diff channels), `@layer` preamble, High Contrast, Forced Colors, and `.dark` / `[data-theme="dark"]` `color-scheme` helpers. |

Pure presentation subpaths (such as pure JSON formatting, structured-string detection, and prose diff/block parsers) remain free of `lit` and `HTMLElement` references so Node build scripts and SSR servers can pre-render or analyze structured payloads directly.

### Global Cascade Layer Stack and Isolation Mechanics

Following [docs/canon/README.md](../canon/README.md) and [RFC 0004](0004-web-native-elements.md), this RFC moves instruments out of `axm.site.instruments` into a top-level layer **`axm.instruments`**. Inline `.axm-token-pill` spans live inside Typebook's editorial prose (`<p>` / `<code>`), and `<axm-theme-popover>` mounts inside Typebook's `#theme-menu`. To keep Typebook's reader rules from overriding embedded instruments, `axm.instruments` sits immediately **above** `axm.typebook` and **below** `axm.site`, `axm.sim`, and `axm.regimes`:

```css
@layer axm.tokens,
       axm.surfaces,
       axm.states,
       axm.utilities,
       axm.layout,
       axm.elements,
       axm.typebook,
       axm.instruments,
       axm.site,
       axm.sim,
       axm.regimes;
```

This ordering lets instruments inherit Color surfaces, Layout flow, and Elements controls, render inside Typebook reader chrome without being overridden, and still yield to host-site customizations (`axm.site`), preview simulations (`axm.sim`), and real OS preference regimes (`axm.regimes`). During rollout, Typebook's global `@layer` declaration adds `axm.instruments`, and `@design-axioms/instruments/standalone.css` (alongside each standalone CSS entrypoint) starts with an explicit `@layer` preamble so hosts importing `tokens.css` or `specimen.css` without Typebook do not get an undeclared `axm.instruments` layer appended after `axm.regimes`. At the same time, `@design-axioms/color-ui`'s remaining six Color math plots (`instruments.css`) move from `axm.site.instruments` into `axm.instruments` alongside its temporary compatibility re-exports, keeping one instrument layer across both packages.

For Light-DOM content-wrapping instruments, all chrome rules use Baseline `@scope` with explicit donut lower bounds so chrome selectors never touch authored specimen HTML:

```css
@layer axm.instruments {
  @scope (.axm-specimen) to (.axm-specimen-stage) {
    /* Toolbar, width dial, lens bar, and telemetry chrome only */
  }
}
```

For Shadow-DOM data-in viewers (`<axm-json>`, `<axm-prose>`), all instances share one adopted `evidenceStyles` base stylesheet plus their component stylesheet (`jsonStyles`, prose styles). No component allocates per-instance stylesheets or injects `<style>` tags into Light DOM.

### Canonical `--axm-*` Token Contract and `standalone.css` Bridge

`@typebook/json/src/styles.ts` currently defines eight color variables under `--typebook-evidence-*` (`--typebook-evidence-scheme`, `-fg`, `-muted`, `-bg`, `-surface`, `-border`, `-accent`, `-positive`, `-negative`) plus typography variables (`-font`, `-mono`). Graduating these viewers into `@design-axioms/instruments` replaces those bespoke color names with Axiomatic's solved `--axm-*` custom properties emitted by `@design-axioms/color`:

| Legacy `--typebook-evidence-*` Role | Canonical `--axm-*` Source | Forced Colors (`@media (forced-colors: active)`) |
| :--- | :--- | :--- |
| Primary foreground (`-fg`) | `--axm-text-high` / `--axm-text-strong` | `CanvasText` |
| Muted metadata & keys (`-muted`) | `--axm-text-subtle` / `--axm-text-subtlest` | `CanvasText` (or `GrayText` only when disabled) |
| Viewer background (`-bg`) | `--axm-surface` (inherited surface context) | `Canvas` |
| Toolbar / inset surface (`-surface`) | Surface step derived from `--axm-surface` / `--axm-border-decorative` | `Canvas` with explicit `1px solid CanvasText` divider |
| Structural hairline (`-border`) | `--axm-border-decorative` (and `--axm-border-interactive` on controls) | `CanvasText` / `ButtonText` (avoid `ButtonBorder`, which WebKit resolves to white-on-white in light Forced Colors) |
| Focus outline & links (`-accent`) | `--axm-focus` for focus outlines; `--axm-text-link` for links | `Highlight` / `LinkText` |
| Positive diff & string literals (`-positive`) | `--axm-positive` (solved by `@design-axioms/color@0.1.0-beta.1`) | `CanvasText` + underline / `+` marker (never color-only) |
| Negative diff (`-negative`) | `--axm-negative` (solved by `@design-axioms/color@0.1.0-beta.1`) | `CanvasText` + `line-through` / `−` marker (never color-only) |

Typography remains host-inheritable (`--axm-font-sans`, `--axm-font-mono`, falling back to `inherit` and `ui-monospace`) so embedded instruments match the reading host's typeface rather than hardcoding `Geist`.

`@design-axioms/color@0.1.0-beta.1` emits the full solved surface, text, border, algebraic state, and semantic diff token set (`--axm-focus`, `--axm-arrival`, `--axm-selection-surface`, `--axm-selection-text`, `--axm-selection-border`, `--axm-positive`, `--axm-negative`, `--axm-warning`, `--axm-invalid`), and `scripts/generate-standalone-css.ts` reads those solved declarations directly from `@design-axioms/color`'s `generateCSS()` output. Under real `forced-colors: active`, diff additions and deletions never rely on background tint alone: `<ins>` retains underline and `+ Added` labeling, `<del>` retains strikethrough and `− Removed` labeling, selection upgrades to `SelectedItem` / `SelectedItemText` inside `@supports`, and toolbar/source containers draw real `1px solid CanvasText` borders.

For hosts that do not run `@design-axioms/color`, `@design-axioms/instruments/standalone.css` is generated at build time from `@design-axioms/color` so its pre-solved defaults never drift from the solver. It defines APCA-verified `--axm-*` defaults on `:root` using `light-dark()`, includes the `@layer` preamble, maps `@media (prefers-contrast: more)` and `@media (forced-colors: active)` system colors, and ships `.dark, [data-theme="dark"] { color-scheme: dark; }` alongside `[data-theme="light"] { color-scheme: light; }`. When `@design-axioms/color` utility classes (`.surface-*`, `.text-*`, `.border-*`) are not loaded on the page, `tokens.css` and `specimen.css` fall back to those inherited `--axm-*` custom properties directly (while full nested surface polarity and live Brand/Accent Atmosphere come from loading `@design-axioms/color`).

### Data-In Inspection Viewers (`<axm-json>`, `<axm-prose>`) and `EvidenceReader`

Graduating `@typebook/json` and `@typebook/prose` preserves their proven behavioral invariants while adding declarative HTML initialization for static docs and SSR.

`<axm-json>` (`AxmJsonElement`) exposes `value: unknown`, `label: string | null` (defaulting to `"JSON"`, with `null` omitting the toolbar frame for inline embedding inside `<axm-prose>`), and `identity: string | null` (changing `identity` resets internal collection and string expansion maps across distinct records). It preserves `ResizeObserver`-driven responsive layout between inline, block, and token string presentation, bounded preview and cycle-safe non-JSON formatting, automatic detection of embedded JSON-object/array strings with original-text / structured-JSON / escape-view toggles, keyboard focus preservation across full-string toggles, and clipboard copy with polite `role="status"` feedback.

`<axm-prose>` (`AxmProseElement`) exposes `text: string`, `previous: string | null` (`null` renders structured reading blocks; a string runs bounded block- and word-level comparison that preserves inline Markdown spans), and an optional `renderSource` callback for host syntax highlighting of fenced code blocks, delegating embedded JSON blocks to `<axm-json>`.

Both elements support declarative HTML initialization alongside reactive JS properties. When `.value` (on `<axm-json>`) or `.text` (on `<axm-prose>`) has not been set via JS property, `connectedCallback()` reads an immediate child `<script type="application/json">` payload and parses it once. Authors who need zero-JS or pre-upgrade readability may include a sibling Light-DOM fallback (such as `<pre>` or static HTML) inside the element; before custom-element upgrade, the browser displays the fallback while keeping `<script>` hidden, and once Shadow DOM attaches, the unslotted fallback ceases to render without layout churn. If JSON parsing fails, the viewer renders an explicit parse-error state alongside the raw payload rather than failing silently. Setting the JS property always takes precedence over declarative children.

Host toolbars coordinate disclosure across multiple viewers without piercing shadow roots through the `EvidenceReader` protocol exported from `@design-axioms/instruments/json`:

```ts
export interface EvidenceReader extends HTMLElement {
  readonly hasExpandedDetails: boolean;
  collapseDetails(): void;
}
export function evidenceReaders(root: ParentNode): EvidenceReader[];
export function visibleEvidenceReader(reader: EvidenceReader): boolean;
```

`evidenceReaders(root)` queries `axm-json, axm-prose`, and disclosure changes dispatch `new Event("evidence-toggle", { bubbles: true, composed: true })` so host controls stay synchronized.

### Prose-Inline and Specimen Frame Instruments

The Light-DOM half of `@design-axioms/instruments` extracts and unifies four already-proven surfaces across the Axiomatic pillars. Static token pills and APCA / status badges (`/tokens`, `/tokens.css`) migrate directly from `@design-axioms/color-ui/tokens`, keeping zero `lit` imports, `aria-hidden="true"` on decorative swatches, glyphs, and icons, real `.surface-*` / `.text-*` / `.border-*` / `.hue-*` classes for live regime inheritance, and explicit `CanvasText` Forced Colors borders. Alongside them, the zero-solver theme store (`/theme-store`) and lazy `<axm-theme-popover>` (`/theme`) migrate from `@design-axioms/color-ui` so any Axiomatic or external docs site can offer appearance (`system` / `light` / `dark`), contrast simulation (`.hc-simulate` / `.fc-simulate`), and optional Brand/Accent Atmosphere controls without pulling Color's math plot bundle.

The Light-DOM `<axm-specimen>` frame (`/specimen`, `/specimen.css`) unifies the shared chrome currently duplicated across `axioms-site` (`src/home.ts`, `src/elements.ts`, `src/elements-specimen.ts`), `@design-axioms/layout` (`width-control.ts`), and `@design-axioms/interaction` (`.axm-proof` in `proofs.css`). Its width dial pairs a native `<input type="range">`, an editable numeric `<input type="number">`, and an optional right-edge pointer drag grip (`widthControl` / `clampWidth`), preserving native keyboard and screen-reader adjustment as well as vertical touch scrolling. Its inspection lens bar provides a mutually exclusive native radio group (`As seen` / `Structure` / `Focus` / `Agent`, or a declared subset) driving an opt-in read-only overlay layer (adopting `<axm-choice>` once RFC 0004 Slice 1 ships) while subscribing to `./theme-store` so inline Light-DOM stages inherit regime changes directly and optional same-origin iframe stages receive synchronized theme commands without per-page `MutationObserver` + `postMessage` glue.

Across `<axm-specimen>`, `<axm-json>`, and `<axm-prose>`, the optional `data-epistemic="observed" | "simulated" | "illustrative"` attribute carries Axiom 7 provenance as a machine-readable contract for captions, future DevTools honesty checks, and optional viewer chrome badges (exact visual presentation settles during Stage 2 authoring trials).

### Extraction-First v0 Slice and Rollout Sequencing

Rollout does not block on [RFC 0004](0004-web-native-elements.md). Stage 2 builds directly against published `@design-axioms/color` and `@design-axioms/layout` packages using native HTML `<fieldset>`/`<input type="radio">` and `[popover="auto"]` inside specimen chrome, then swaps those chrome controls onto `@design-axioms/elements` (`<axm-choice>`, `<axm-popover>`) once RFC 0004 Slice 1 ships.

The v0 slice extracts only proven surfaces before designing any net-new instruments:

1. Graduate `@typebook/json` and `@typebook/prose` into `@design-axioms/instruments/json` and `/prose`, replacing `--typebook-evidence-*` with `--axm-*` tokens and adding declarative `<script type="application/json">` initialization plus `standalone.css`.
2. Lift static token pills, APCA badges, `./theme-store`, and `<axm-theme-popover>` out of `@design-axioms/color-ui` into `@design-axioms/instruments` (leaving thin deprecation re-exports in `@design-axioms/color-ui` while current consumers migrate, with Color's six math plots and `compileColorDocPage` staying in `@design-axioms/color-ui`).
3. Extract the Light-DOM `<axm-specimen>` frame (width dial, lens bar, regime sync, and comparison/proof framing) from `axioms-site` (`home.ts`, `elements.ts`, `elements-specimen.ts`), Layout's `width-control.ts`, and Interaction's `.axm-proof`, proving it by adopting it in `axioms-site` and `vercel-labs/typebook`. This supplies the reusable specimen mechanics for [RFC 0004](0004-web-native-elements.md)'s interactive documentation while `axioms-site` continues to own *HTML: The Good Parts*'s chapter layout and side-by-side HTML source views.

## Drawbacks

Splitting Light DOM and Shadow DOM inside one package adds real maintenance cost. Contributors and coding agents have to remember which instruments are Light DOM (`<axm-specimen>`, `<axm-theme-popover>`, static pills) and which are Shadow DOM (`<axm-json>`, `<axm-prose>`), and tests must verify Forced Colors, `.hc-simulate`/`.fc-simulate`, focus outlines, and keyboard navigation across both models in Chromium, Firefox, and WebKit.

Shadow DOM inside `<axm-json>` and `<axm-prose>` adds two constraints. First, those viewers cannot use `.surface-card` or `.hue-success` classes directly inside their shadow roots; they rely strictly on inherited `--axm-*` custom properties and `color-scheme`, which makes them sensitive to gaps in Color's emitted custom-property surface (mitigated in Stage 2 by `@design-axioms/color@0.1.0-beta.1`'s solved state and semantic diff tokens, which `standalone.css` now emits at build time). Second, unlike 0 KB static Light-DOM token pills, `<axm-json>` and `<axm-prose>` need either JavaScript execution or explicit Light-DOM fallback markup (`<pre>`) to display content when scripts are disabled.

Shipping all v0 surfaces in one package keeps `lit` in `@design-axioms/instruments`'s `dependencies` (adding ~6 KB gzip to bundles that import `/json`, `/prose`, or `/theme`, matching [RFC 0001](0001-shared-ui-kit.md)), even though static subpaths (`/tokens`, `/theme-store`, `/specimen`, and all `.css` files) import zero `lit` code. Maintaining `standalone.css` also requires a build-time generation step tied to `@design-axioms/color` so non-Axiomatic hosts stay aligned with the Color solver.

Moving `@typebook/json` and `@typebook/prose` from `vercel-labs/typebook` into `design-axioms/axiomatic-instruments` brings one-time migration work: switching Typebook itself from workspace imports to the published `@design-axioms/instruments` package, publishing under `Apache-2.0`, and keeping compatibility re-exports in `@design-axioms/color-ui` while existing beta consumers move over.

Finally, a higher-level package above `@design-axioms/elements` can easily become a dumping ground for product-specific widgets. Keeping it strictly domain-blind requires active review discipline, just as `@design-axioms/elements` requires discipline around its 5-gate rubric.

## Rationale and Alternatives

### Alternative 1: Keep Instruments in `wycats/` or `vercel-labs/`

Putting this package in a personal namespace (`wycats/`) or inside `vercel-labs/` would skip Axiomatic's cascade conventions and domain-blind gate, and would allow bundling domain-specific views like agent protocol timelines or shell turn diagrams right next to `<axm-json>`.

The problem is split-brain duplication. `axioms.design`, Color, Layout, Interaction, and *HTML: The Good Parts* already need token pills, APCA badges, `<axm-theme-popover>`, width dials, 4-lens inspection bars, and live specimen frames inside `design-axioms/`. Putting the evidence viewers in another org leaves Axiomatic maintaining one docs/specimen kit while `wycats/` or `vercel-labs/` maintains a parallel evidence kit with its own `--typebook-evidence-*` palette. Keeping domain-blind instruments in `design-axioms/axiomatic-instruments` gives every Axiomatic doc site and every external consumer one token contract while leaving domain-specific widgets in their own app repos.

### Alternative 2: Strict Light-DOM Model A Everywhere (No Shadow DOM)

[RFC 0004](0004-web-native-elements.md) forbids Shadow DOM across `@design-axioms/elements`, and [RFC 0001](0001-shared-ui-kit.md) removed Shadow DOM from `Token.vue` because it broke Forced Colors in Firefox and Safari. Using Light DOM for `<axm-json>` and `<axm-prose>` would give the entire org one mental model: diff rows and JSON toolbars could wear `.surface-workspace`, `.hue-success`, and `.hue-error` directly, and `.hc-simulate` / `.fc-simulate` ancestor selectors would work without bridging.

What breaks in Light DOM is host CSS outside `axioms.design`. `<axm-json>` and `<axm-prose>` are not tiny inline pills; they render hundreds of measured grid rows, hidden measurement spans, `<details>` trees, `<pre>` blocks, and `<ins>`/`<del>` diffs inside apps running Tailwind Typography `.prose`, Next.js, React, and Svelte. In Light DOM, unlayered `.prose pre`, `.prose code`, `.prose ul`, and `.prose details` rules wreck layout and `ResizeObserver` width measurements, while framework reconcilers fight imperative internal DOM updates. Unlike `<axm-popover>` or `<axm-specimen>`, an opaque data-in viewer never wraps authored form controls, `<label for>` bindings, or Layout children, so extending [WEB-NATIVE-ARCHITECTURE.md](../WEB-NATIVE-ARCHITECTURE.md) Axiom 6.3 for data-in viewers draws a clean structural fence.

### Alternative 3: Leave `@typebook/json` and `@typebook/prose` in `vercel-labs/typebook`

Leaving `@typebook/json` and `@typebook/prose` in `vercel-labs/typebook` (published as `@typebook/*`) and scoping `@design-axioms/instruments` only to Axiomatic's pills, regime switcher, and specimen frames would avoid cross-org migration and keep Typebook self-contained.

Live specimen rigs and structured evidence viewers are two halves of the same inspection loop. Whenever a specimen emits focus, event, or ARIA telemetry, or compares before-and-after behavior, the readout is a JSON payload or a prose diff. Keeping the readers on a separate `--typebook-evidence-*` theme palette in another org creates visual and accessibility drift right inside the same inspection frame and forces consumers (`workbench`, `daily`, `locald-dashboard`, ASEC) to maintain two theming contracts.

### Alternative 4: Fold Instruments Into `@design-axioms/elements` or `@design-axioms/devtools`

Adding these components to `@design-axioms/elements` or `@design-axioms/devtools` would avoid creating a new repo, but breaks both packages' boundaries. `@design-axioms/elements` is strictly the 5-gate, zero-config-prop, sunsettable web-native floor; browsers will never standardize `<axm-json>` or a specimen lens bar, and adding Lit viewers there would contradict *HTML: The Good Parts*. `@design-axioms/devtools` is a read-only audit engine, Playwright/CLI runner, and host-injected overlay; bundling author-facing documentation and dashboard viewers into it would conflate verification tooling with embedded reading surfaces.

### Alternative 5: Split Static/Specimen Tools and Lit Viewers Into Separate Packages

Publishing separate `@design-axioms/instruments-static` (zero `lit`) and `@design-axioms/instruments-viewers` (`lit`) packages would keep `lit` out of `node_modules` for build-only consumers. We default to one package with strict subpath isolation because every real documentation consumer (`axioms-site`, Typebook, pillar docs) uses both halves together, subpath exports already keep static browser bundles at 0 KB of `lit` (as proven by `@design-axioms/color-ui` in [RFC 0001](0001-shared-ui-kit.md)), and one package avoids synchronized multi-package releases during v0 extraction.

### Doing Nothing

Doing nothing leaves `@typebook/json` and `@typebook/prose` locked as private packages with hardcoded fallback hexes, leaves generic pills and `<axm-theme-popover>` tangled inside `@design-axioms/color-ui`, and forces `axioms-site`'s *HTML: The Good Parts* chapters to build yet another local copy of specimen frames, width dials, and lens bars.

## Prior Art

Within our own repos, this design builds directly on `@typebook/json` and `@typebook/prose` (pure formatting/diff modules paired with Lit Shadow-DOM viewers and `EvidenceReader`), `@design-axioms/color-ui` (0 KB static Light-DOM token pills and lazy `<axm-theme-popover>` from [RFC 0001](0001-shared-ui-kit.md) and [RFC 0002](0002-color-migration-and-cutover.md)), and `@design-axioms/devtools` (Shadow-DOM isolation for `<axm-devtools>` from [RFC 0003](0003-feature-flags-and-devtools.md)).

Outside Axiomatic, three patterns inform the tradeoffs. Browser DevTools object inspectors (Chrome DevTools, Firefox Object Inspector) set the bar for inline previews, progressive disclosure, copy ergonomics, and nested string inspection, but only exist inside browser chrome. Shoelace and Lit proved that CSS custom properties and `color-scheme` can theme Shadow-DOM widgets inside Tailwind and Next.js hosts without `.prose` interference, though each component kit typically invents its own flat variable palette rather than reading solved contrast tokens. Storybook, Observable notebooks, MDN live samples, and Sandpack popularized interactive specimens, usually with a heavy client runtime or mandatory iframe wrapper; `@design-axioms/instruments` keeps inline tokens at 0 KB static HTML and runs Light-DOM specimens directly on the host page whenever an isolated viewport is not needed.

## Unresolved Questions

### Stage 1→2 Gates (Settled)

1. **Cross-engine Shadow-DOM Forced Colors and `.prose` spike (passed 3/3 engines):** A Playwright spike across Chromium, Firefox 157, and WebKit verified that Shadow-DOM `<axm-json>` (shared `adoptedStyleSheets`, zero `:host-context()`) inherits light, dark, Brand Atmosphere (`--axm-hue` / `--axm-chroma`), `.hc-simulate`, `.fc-simulate` (light and dark), and real `@media (forced-colors: active)` via `--axm-*` tokens and `color-scheme`, while blocking unlayered Tailwind `.prose` rules completely. Two concrete rules follow from the spike: use `ButtonText` or `CanvasText` rather than `ButtonBorder` on buttons under Forced Colors (WebKit resolves `ButtonBorder` to `rgb(255, 255, 255)` in light Forced Colors), and require `.not-prose` around Light-DOM `<axm-specimen>` frames inside unlayered Tailwind `.prose` containers (where donut `@scope` then isolates chrome and stage across all three engines).
2. **Package licensing (`Apache-2.0`):** `design-axioms/axiomatic-instruments` uses `Apache-2.0`, matching `vercel-labs/typebook` (`@typebook/json`, `@typebook/prose`) and staying compatible with existing `@design-axioms/*` packages. `@design-axioms/color-ui` retains thin compatibility re-exports during transition so landing `0.1.0` stable across the existing seven packages is not blocked on `axiomatic-instruments`.

### Stage 2 Outcomes (Settled)

1. **Solved `--axm-*` semantic & state tokens (shipped):** `@design-axioms/color@0.1.0-beta.1` shipped solved `--axm-focus`, `--axm-arrival`, `--axm-selection-{surface,text,border}`, `--axm-positive`, `--axm-negative`, `--axm-warning`, and `--axm-invalid` across base, High Contrast, `.fc-simulate`, and real Forced Colors (`@supports SelectedItem`). `axiomatic-instruments#6` aligned `standalone.css`, `evidenceStyles`, `controls.css`, `specimen.css`, and `theme-popover.css` directly onto those solved tokens.
2. **Dual-surface authoring contract & 6-rule authoring canon (calibrated):** Four clean-room fresh-agent trials compared bare API docs against a 4-rule canon across documentation and debug-dashboard prompts. Without the canon, agents omitted Light-DOM JS-off fallbacks (`0/4`), omitted `.not-prose` inside Tailwind `.prose` (`0/1`), and mislabeled hardcoded JSON as `data-epistemic="observed"`. With the canon, all 4 declarative viewers included Light-DOM fallbacks, `.not-prose` was applied cleanly, and runtime `fetch()` telemetry was separated from `illustrative` and `simulated` fixtures. The trials also uncovered two sharper rules now codified in [docs/canon/instruments.md](../canon/instruments.md): never place top-layer `<dialog>` inline inside `<axm-specimen>` (use `./specimen-frame`), and never wrap static JSON `<pre>` payloads in `<axm-specimen>` (use `<axm-json data-epistemic="simulated|illustrative">`).
3. **Inline `<axm-specimen>` vs. `./specimen-frame` subpath (provisionally settled):** `axiomatic-instruments#6` moved same-origin iframe `postMessage` orchestration (`connectSpecimenFrame`, `createSpecimenIframeBridge`, `applySpecimenTheme`) into `@design-axioms/instruments/specimen-frame`, keeping inline `<axm-specimen>` zero-`postMessage`.

### In Stage 3 (Real-Use Observation)

1. **Story coherence of the `./specimen-frame` split:** Observe how `./specimen` and `./specimen-frame` feel together once `axioms-site`'s `/elements/` Stress Bench and external dashboards adopt both, verifying the subpath split does not fracture the unified specimen story before freezing RFC 0005 at Stage 4.
2. **Post-`typebook-docs` release cleanup:** Once `typebook-docs` publishes a release containing `vercel-labs/typebook#28` (declaring `axm.instruments` in `cascadeLayerOrder`), remove the temporary `layer(axm.site.instruments)` wrappers in `axioms-site`'s `src/site.css`.

## Future Possibilities

Once the extraction-first v0 slice is proven across `axioms-site`, Typebook, and at least one operational dashboard, three extensions fit inside the same domain-blind boundary: pairing `<axm-json>` with a structural object/array diff mode alongside `<axm-prose>`'s text diff; extracting the generic parts of `@design-axioms/layout`'s `source-panel.ts` (width-aware printing, roving keyboard navigation over named nodes, and linked specimen highlighting) if a second pillar or external consumer needs linked code-to-specimen inspection; and adding a Typebook build-time plugin that pre-renders the Light-DOM fallback inside declarative `<axm-json>` and `<axm-prose>` blocks using the pure `presentation.ts` and `reading.ts` modules.
