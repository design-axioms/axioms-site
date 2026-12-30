---
stage: proposal
---

# RFC 0005: Axiomatic Instruments (`@design-axioms/instruments`)

## Summary

Establish a dedicated repository, `design-axioms/axiomatic-instruments`, publishing **`@design-axioms/instruments`**: a library of strictly domain-blind reading, inspection, and live specimen surfaces layered over `@design-axioms/color`, `@design-axioms/layout`, and `@design-axioms/elements`. The package consolidates five currently fragmented surfaces onto one canonical `--axm-*` solved token contract: the structured JSON and prose-diff evidence viewers from `vercel-labs/typebook` (`@typebook/json` and `@typebook/prose`), the cross-pillar static token pills, APCA contrast badges, zero-solver theme store, and lazy `<axm-theme-popover>` from `@design-axioms/color-ui`, the width controls and source readouts from `@design-axioms/layout` docs, the proof frames from `@design-axioms/interaction` docs, and the specimen frames, 4-lens inspection bars, and focus telemetry harnesses from `axioms-site`.

This proposal locks four directional commitments — strictly domain-blind scope, a home in `design-axioms/`, unified consolidation across Typebook and Axiomatic's pillars, and the `@design-axioms/instruments` name — while treating two architectural bets as explicitly provisional pending empirical verification: a split-DOM boundary over one `--axm-*` token contract (with a standalone CSS bridge for non-Axiomatic hosts), and a dual-surface authoring contract paired with an agent-tested authoring canon. Both hosts are first-class from day one: static technical documentation (0 KB compiled tokens/badges plus progressively upgraded specimen frames and viewers) and live operational debug dashboards or external Next.js/Tailwind apps.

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

Whenever an author writes serious technical documentation or builds an operational debug view, the same handful of inspection surfaces show up immediately. Readers need to see a real JSON payload without losing long tokens or nested JSON strings to raw `<pre>` walls, read a word- and block-level diff of text changes, check a token pill or APCA contrast readout inline with prose, or poke at a live interactive specimen while dragging its width, switching contrast regimes, and watching focus move.

Today, those surfaces are split across five places in our repositories with incompatible styling systems, DOM models, and host assumptions. In `vercel-labs/typebook`, `@typebook/json` and `@typebook/prose` are private workspace packages (`"private": true`) implementing high-craft Lit Shadow-DOM evidence readers (`<typebook-json>` and `<typebook-prose>`) backed by clean, DOM-free presentation and diff modules (`presentation.ts`, `structured-string.ts`, `changes.ts`, `reading.ts`) and a host disclosure protocol (`EvidenceReader` in `inspection.ts`). Because they live privately inside Typebook, other repositories cannot install them. Worse, their shared `evidenceStyles` stylesheet invents a bespoke `--typebook-evidence-*` CSS variable palette with hardcoded `light-dark(#25282d, #ededed)` defaults instead of reading Axiomatic's solved `--axm-*` tokens, so they neither inherit Brand/Accent Atmosphere nor participate in High Contrast or Forced Colors regimes automatically.

Inside `design-axioms/`, the duplication runs in parallel. As anticipated in [RFC 0001](0001-shared-ui-kit.md), `@design-axioms/color-ui` mixes generic cross-pillar primitives — 0 KB static Light-DOM token pills, APCA contrast badges, the zero-solver `./theme-store`, and the lazy Light-DOM `<axm-theme-popover>` atmosphere and contrast switcher — with six Color-specific mathematical instruments (`<axm-taper-curve>`, `<axm-palette-grid>`, `<axm-validity-grid>`, `<axm-surface-map>`, `<axm-surface-tile>`, and `<axm-preferences-preview>`). Any page that only wants token pills or a contrast regime switcher ends up depending on a Color-specific UI package whose CSS lives under `@layer axm.site.instruments`.

Meanwhile, live specimen framing has been rebuilt three times over. `@design-axioms/layout`'s documentation (`documentation/components/source/`) maintains its own pointer-and-numeric width controller (`width-control.ts`), interactive declaration panel (`source-panel.ts`), outline panel, and readouts. `@design-axioms/interaction`'s documentation maintains its own proof container (`.axm-proof` in `proofs.css`), custom segmented radio styling (`.axm-seg-radio`), and bespoke proof harnesses (`dismiss-proof.ts`, `explore-proof.ts`, `focus-proof.ts`). And `design-axioms/axioms-site` (`src/home.ts`, `src/tokens.ts`, and the in-flight `elements.ts` + `elements-specimen.ts` lab) re-implements specimen frames, range-plus-drag width dials, the 4-lens inspection bar (`As seen` / `Structure` / `Focus` / `Agent`), live focus telemetry readouts, and iframe theme synchronization as site-local glue — right as [RFC 0004](0004-web-native-elements.md) holds *"Interactive documentation & playground POV on `axioms.design`"* as an open Stage 1→2 steering question.

The demand extends well beyond `axioms.design`. Typebook's own documentation, Vercel Labs projects such as ASEC running on Next.js and Tailwind, and operational tools like `workbench`, `daily`, `locald-dashboard`, and `exo3/ui` all want to drop the same JSON viewers, prose diffs, token badges, and live specimens into prose pages and debug panes. In those hosts, a naive Light-DOM data viewer gets clobbered by Tailwind `.prose` descendant rules or fights React and Svelte DOM reconciliation, while an unbridged Shadow-DOM component drops out of dark mode, High Contrast, and Forced Colors. We do not need another general-purpose SaaS widget kit; we need one shared, domain-blind home for the reading, inspection, and specimen instruments we already build and maintain.

## Guide-Level Explanation

Two conceptual boundaries untangle what was previously conflated across those five repositories. Once those boundaries are clear, every existing piece falls cleanly into place.

### Boundary 1: Floor Primitives vs. Domain-Blind Instruments vs. App Widgets

Axiomatic now spans three distinct layers of UI abstraction, and only the first two belong inside the `design-axioms` organization. At the floor sit **platform-floor primitives** (`@design-axioms/elements`, [RFC 0004](0004-web-native-elements.md)): the strict 5-gate web-native contract shipping Light-DOM `<axm-*>` relation hosts (`<axm-popover>`, `<axm-choice>`) and `@layer axm.elements` native leaf CSS contracts (`<dialog>`, `<details>`, Switch, `<select>`, text controls, buttons), where every runtime piece is minimal and sunsettable as browsers converge.

Directly above Color, Layout, and Elements sit **domain-blind inspection and specimen instruments** (`@design-axioms/instruments`, this RFC). A JSON tree viewer, a word/block prose diff, an inline token pill, an APCA or status badge, a regime switcher, a width dial, an inspection lens bar, or a live specimen frame knows nothing about agents, shells, invoices, or build pipelines; it works identically whether embedded inside an *HTML: The Good Parts* chapter or inside a live operational debugger. Everything above that — **domain-specific application views** such as protocol turn timelines, shell anatomy diagrams, agent trace cards, and product workflows — stays outside `design-axioms/` in the application repositories that own those domains, keeping Axiomatic's canon tight and preventing instrument drift.

This split also sharpens the boundaries of Axiomatic's two existing tooling packages. `@design-axioms/color-ui` retains strictly Color-domain math plots (`<axm-surface-tile>`, `<axm-surface-map>`, `<axm-taper-curve>`, `<axm-preferences-preview>`, `<axm-validity-grid>`, `<axm-palette-grid>`) and Color's build-time doc compilers (`compileColorDocPage`). `@design-axioms/devtools` ([RFC 0003](0003-feature-flags-and-devtools.md)) retains the read-only browser audit engine (`engine.ts`), the unified Playwright and CLI runner, and the host-injected `<axm-devtools>` audit overlay.

### Boundary 2: A Provisional Split-DOM Rule Over One `--axm-*` Token Contract

Earlier Axiomatic RFCs drew a simple line: Light DOM for author UI, Shadow DOM for `<axm-devtools>`. Inspecting our five real instrument sources reveals that "instruments" actually contain two structurally different kinds of surfaces, and forcing both into a single DOM mechanism breaks one side or the other. As a **provisional working default** (tested explicitly under [Unresolved Questions](#unresolved-questions)), `@design-axioms/instruments` splits DOM encapsulation along a clean content boundary while keeping one single token contract underneath.

Prose-inline and authored-content-wrapping instruments stay in **Model A Light DOM**, styled via `@layer axm.instruments` and Baseline `@scope` with donut lower bounds (`@scope (.axm-specimen) to (.axm-specimen-stage)`). Token pills, status and APCA badges, `<axm-theme-popover>`, specimen frames, before/after comparison frames, width dials, and lens bars wrap or sit inline with authored HTML. Keeping them in Light DOM preserves a 0 KB static build-time HTML floor in Markdown, Typebook, and SSR, lets `@design-axioms/color` `.surface-*` and `@design-axioms/layout` rules flow right into the specimen stage, and keeps native `<label for>`, `commandfor`, anchors, and form controls intact.

Opaque data-in inspection viewers use **Shadow DOM**, sharing one `adoptedStyleSheets` stylesheet (`evidenceStyles`) that reads inherited `--axm-*` custom properties and `color-scheme`. `<axm-json>` and `<axm-prose>` never wrap arbitrary authored HTML slots; their inputs are structured JavaScript data, text strings, or an embedded `<script type="application/json">` payload, and they manage intricate internal DOM trees (`ResizeObserver`-fitted inline/block/token string layouts, lazy `<details>` collections, copy feedback). Shadow DOM shields those internal trees from Tailwind/`.prose` cascade vandalism and React or Svelte hydration reconcilers, while inherited `--axm-*` custom properties and `color-scheme` keep them responding live to light/dark mode, Brand/Accent Atmosphere, High Contrast, and Forced Colors. This is a **proposed conditional extension** to [WEB-NATIVE-ARCHITECTURE.md](../WEB-NATIVE-ARCHITECTURE.md) Axiom 6.3: whereas `<axm-devtools>` uses Shadow DOM for host-injected audit isolation, opaque data-in viewers with zero authored HTML slots, form controls, or Layout children would share the Shadow-DOM carve-out for cascade and reconciler defense, contingent on passing cross-engine Forced Colors and simulation verification.

Both halves share two load-bearing properties. First, pure DOM-free presentation logic (`tokens.ts`, `presentation.ts`, `structured-string.ts`, `changes.ts`, `reading.ts`) lives in zero-Lit subpaths so Node build pipelines and SSR servers can emit 0 KB static HTML while interactive custom elements run the exact same formatting and diff algorithms. Second, one `--axm-*` token contract replaces `--typebook-evidence-*`. Hosts already running `@design-axioms/color` provide live solved surfaces and tokens automatically; non-Axiomatic hosts (such as a Next.js + Tailwind + Fumadocs site) import `@design-axioms/instruments/standalone.css`, a small build-generated Axiomatic CSS bridge (defining pre-solved `:root` `--axm-*` tokens, Forced Colors mappings, and a `.dark { color-scheme: dark; }` helper) so `--axm-*` viewers — and fallback styles on Light-DOM pills and specimen chrome when Color utility classes are absent — render with APCA-verified contrast out of the box without adopting Axiomatic site-wide.

### Running Scenario: A "Before → After" API and Specimen Inspection Page

To see how both DOM halves and both authoring surfaces work together, walk through one concrete scenario grounded directly in [RFC 0004](0004-web-native-elements.md)'s repeated service-row specimen (`src/elements-specimen.ts`) and Typebook's JSON and prose evidence readers.

#### 1. Inside a Static Technical Document

Suppose an author is writing an *HTML: The Good Parts* chapter on `axioms.design` (or a technical spec in Typebook or ASEC) explaining why `<axm-popover>` preserves native light-dismiss focus when a user clicks away onto a filter input.

In the prose paragraph, inline token references like `<code data-token=".surface-raised">` and `<code data-token=".border-interactive">` compile at build time via `@design-axioms/instruments/tokens` into static Light-DOM `.axm-token-pill` spans wearing real `.surface-raised` and `.border-interactive` classes. Static reading pages ship 0 KB of JavaScript for pills and APCA badges.

Next, the author embeds a live Light-DOM `<axm-specimen>` frame wrapping the actual service-row markup (or, when true viewport edge flips and media queries are under test, a same-origin specimen iframe synchronized through the same controller). The frame supplies the width dial (range slider plus numeric pixel input and drag grip, unifying Layout's `width-control.ts` and `axioms-site`'s `home.ts`), the 4-lens inspection bar (`As seen` / `Structure` / `Focus` / `Agent`), and a regime preview switch wired to the shared zero-solver `./theme-store`. Because the frame styles live inside `@scope (.axm-specimen) to (.axm-specimen-stage)` in `@layer axm.instruments`, the chrome cannot leak styling into the service row inside `.axm-specimen-stage`, while the service row itself inherits the page's real Color surfaces and Layout primitives unchanged.

Right below the specimen, the author shows the focus telemetry and the before-vs-after behavioral explanation using `<axm-json>` and `<axm-prose>`. In static HTML or Markdown, both elements accept declarative `<script type="application/json">` payloads — paired with optional Light-DOM fallback markup (such as a plain `<pre>`) when zero-JS readability is required, since attaching Shadow DOM on upgrade automatically replaces unslotted Light-DOM children without layout churn. Until live specimen interaction occurs, the initial snapshot is marked `data-epistemic="illustrative"` so the page never implies a static fixture was live-observed:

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

When the reader clicks "Filter services" inside the live specimen above, the page's specimen controller updates `jsonViewer.value` with the fresh `SpecimenStateMessage` telemetry object and flips `data-epistemic` to `"observed"`, transitioning honestly from an illustrative example to live telemetry.

#### 2. Inside a Live Debug Dashboard (Including a Tailwind Host)

Now take those exact same `<axm-json>` and `<axm-prose>` viewers and mount them inside an operational debugger such as `locald-dashboard`, `workbench`, or a Next.js + Tailwind ASEC inspector pane. There is no static build step and no Axiomatic Color stylesheet on the page.

The host imports `@design-axioms/instruments/standalone.css` once at the app root, imports `@design-axioms/instruments/json` and `@design-axioms/instruments/prose`, and binds reactive JavaScript properties directly:

```ts
jsonEl.identity = run.id;
jsonEl.label = "Audit payload";
jsonEl.value = run.payload;

proseEl.previous = run.baselineSummary;
proseEl.text = run.currentSummary;
```

Setting `identity` resets per-collection expansion state cleanly whenever the operator switches from one run to another, while keeping expansion state intact across live polls of the same run. When a long JSON string contains an embedded JSON document, `structuredString()` recognizes it automatically and offers a `Show original text` / `Show as JSON` toggle right inside the row. When the operator opens several nested collections across multiple cards, the host queries `evidenceReaders(container)` to enable a single "Collapse all details" button — reacting to the composed `evidence-toggle` event without ever reaching into any viewer's shadow tree.

#### 3. Edge Cases and Failure Modes

Three concrete failure modes test whether the split holds up in hostile environments.

First, consider a Light-DOM `<axm-specimen>` dropped inside a Tailwind Typography `.prose` container. Donut `@scope (.axm-specimen) to (.axm-specimen-stage)` prevents specimen chrome from leaking into the authored stage, and `@layer axm.instruments` keeps specificity low and predictable, yet unlayered `.prose p` or `.prose button` rules still outrank layered rules in CSS. The boundary stays honest: hosts running Tailwind Typography wrap Light-DOM specimens in `.not-prose` (or layer their prose rules below `axm.instruments`), whereas opaque `<axm-json>` and `<axm-prose>` viewers inside `.prose` need no `.not-prose` wrapper at all because Shadow DOM blocks `.prose` descendant selectors completely.

Second, many Next.js and Tailwind applications toggle dark mode by adding `.dark` to `<html>` without setting CSS `color-scheme: dark`. Because solved `--axm-*` tokens rely on `light-dark()`, an unbridged Shadow-DOM viewer would remain stuck in light mode on a dark page. `@design-axioms/instruments/standalone.css` addresses this directly by shipping a `.dark { color-scheme: dark; }` bridge alongside `[data-theme="dark"]` and `[data-theme="light"]` so inherited `color-scheme` resolves `light-dark()` accurately inside every shadow tree.

Third, polished inspection chrome creates a subtle epistemic risk under [WEB-NATIVE-ARCHITECTURE.md](../WEB-NATIVE-ARCHITECTURE.md) Axiom 7. Placing a styled `<axm-json>` card beneath a specimen makes it easy for a reader to mistake a hardcoded fixture for live observed telemetry, or a simulated `.fc-simulate` preview for real OS `forced-colors: active`. Instruments therefore carry explicit epistemic framing — distinguishing live observed telemetry, simulated regime previews, and illustrative static fixtures in both labels and markup — rather than letting polished chrome imply verification that never happened.

## Reference-Level Explanation

### Committed Decisions vs. Provisional Working Defaults

Because this RFC is at `stage: proposal`, it separates directional commitments already settled from working defaults that remain testable through Stage 2 verification.

Four decisions are **committed** for this direction. First, scope stays strictly domain-blind: `@design-axioms/instruments` owns only reading, inspection, and specimen surfaces that work identically in technical documentation and operational debug dashboards, while domain-specific widgets (agent timelines, shell turn anatomy diagrams, product workflows) stay outside `design-axioms/`. Second, the package lives in `design-axioms/axiomatic-instruments`, preventing split-brain drift between `axioms.design`/pillar docs and external consumers (`typebook`, `workbench`, `daily`, `locald-dashboard`, `exo3/ui`, ASEC). Third, consolidation is unified: `@typebook/json` and `@typebook/prose` graduate into this repository alongside generic tokens, badges, regime switchers, width controls, lens bars, proof frames, and specimen harnesses from `@design-axioms/color-ui`, Layout/Interaction docs, and `axioms-site`, leaving `@design-axioms/color-ui` with only Color's six math plots and doc compilers and `@design-axioms/devtools` with the audit engine, Playwright/CLI runner, and `<axm-devtools>` overlay. Fourth, the package name is `@design-axioms/instruments`, matching existing Axiomatic vocabulary ([RFC 0001](0001-shared-ui-kit.md), [RFC 0002](0002-color-migration-and-cutover.md)) while avoiding both SaaS widget-library gravity (`ui`, already rejected in [RFC 0004](0004-web-native-elements.md)) and Color vocabulary collision (`surfaces`).

Two architectural bets remain **explicitly provisional** and empirically gated in [Unresolved Questions](#unresolved-questions): the split-DOM boundary over one `--axm-*` token contract (Light DOM + `@layer axm.instruments` + donut `@scope` for prose/content-wrapping frames; Shadow DOM + shared `adoptedStyleSheets` reading inherited `--axm-*` tokens and `color-scheme` for opaque data-in viewers; plus `standalone.css` for non-Axiomatic hosts), and the dual-surface authoring contract paired with an empirical content-authoring canon refined through clean-room fresh-agent trials once v0 elements exist.

Three **packaging and rollout defaults** guide v0 execution: shipping all v0 surfaces from a single package with strict subpath isolation (declaring `lit` as a runtime dependency imported solely by interactive custom-element subpaths so static Markdown and SSR pipelines pull 0 KB of `lit`), staying unblocked relative to [RFC 0004](0004-web-native-elements.md) by building directly on `@design-axioms/color` and `@design-axioms/layout` now and swapping specimen chrome onto `<axm-popover>` / `<axm-choice>` once RFC 0004 Slice 1 ships, and keeping v0 strictly extraction-first before designing any net-new instruments.

### Provisional v0 Package Layout and Subpath Exports

`@design-axioms/instruments` is a single ES module package with strict dependency separation between pure static subpaths and interactive Lit subpaths. Importing any pure or CSS subpath must pull 0 KB of `lit` and 0 KB of `@design-axioms/color/browser` (the exact subpath names below are the provisional v0 layout, subject to Stage 2 ergonomic checks):

| Subpath | Runtime Deps | DOM Model | Responsibility |
| :--- | :--- | :--- | :--- |
| `@design-axioms/instruments/tokens` | Zero (pure TS) | Light DOM (HTML string + DOM builders) | `classifyColorToken`, `renderTokenPillHtml`, `createTokenPill`, `renderApcaBadgeHtml`, `renderApcaBadge`, status badge helpers (graduated from `@design-axioms/color-ui/tokens`). |
| `@design-axioms/instruments/tokens.css` | CSS only | Light DOM (`@layer axm.instruments`) | Static styles for `.axm-token-pill` and `.apca-badge` / status badges, including Forced Colors edges and `--axm-*` fallbacks. |
| `@design-axioms/instruments/json` | `lit` (pure helpers also exported) | Shadow DOM (`adoptedStyleSheets`) | `<axm-json>` (`AxmJsonElement`), `EvidenceReader` protocol (`evidenceReaders`, `visibleEvidenceReader`), pure presentation and structured-string helpers. |
| `@design-axioms/instruments/prose` | `lit` (pure helpers also exported) | Shadow DOM (`adoptedStyleSheets`) | `<axm-prose>` (`AxmProseElement`), pure sequence-diff and prose-block parsing helpers. |
| `@design-axioms/instruments/specimen` | Zero `lit` (pure DOM / native controls) | Light DOM | `<axm-specimen>` frame, width control (`widthControl`, `clampWidth`), 4-lens inspection bar, and optional iframe telemetry bridge. |
| `@design-axioms/instruments/specimen.css` | CSS only | Light DOM (`@layer axm.instruments` + donut `@scope`) | Specimen chrome, comparison/proof frame (`.axm-proof` successor), width grip, lens bar, and telemetry strip. |
| `@design-axioms/instruments/theme-store` | Zero (pure TS) | None (DOM state store) | Zero-solver `createThemeStore` / `getThemeStore` managing `scheme`, `regime` (`.hc-simulate`, `.fc-simulate`), and custom Brand/Accent persistence. |
| `@design-axioms/instruments/theme` | `lit` + lazy `@design-axioms/color/browser` | Light DOM | Lazy `<axm-theme-popover>` and `mountEnvironmentControl`, plus `ReactiveThemeController` (graduated from `@design-axioms/color-ui`). |
| `@design-axioms/instruments/standalone.css` | CSS only | Host root bridge | Build-generated pre-solved Axiomatic `--axm-*` token defaults, `@layer` preamble, `light-dark()` surfaces, Forced Colors system-color overrides, and `.dark` / `[data-theme="dark"]` `color-scheme` helpers for non-Axiomatic hosts. |

Pure presentation subpaths (such as pure JSON formatting, structured-string detection, and prose diff/block parsers) remain free of `lit` and `HTMLElement` references so Node build scripts and SSR servers can pre-render or analyze structured payloads directly.

### Global Cascade Layer Stack and Isolation Mechanics

Following [docs/canon/README.md](../canon/README.md) and [RFC 0004](0004-web-native-elements.md), this RFC promotes instruments out of `axm.site.instruments` into a first-class global layer **`axm.instruments`**. Critically, inline `.axm-token-pill` spans live inside Typebook's editorial prose (`<p>` / `<code>`), and `<axm-theme-popover>` mounts inside Typebook's `#theme-menu`. To preserve today's proven precedence without Typebook prose or masthead rules clobbering embedded instruments, `axm.instruments` sits immediately **above** `axm.typebook` and **below** `axm.site`, `axm.sim`, and `axm.regimes`:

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

This ordering lets instruments inherit Color surfaces, Layout flow, and Elements controls, render cleanly inside Typebook reader chrome, and still yield to host-site customizations (`axm.site`), preview simulations (`axm.sim`), and real OS preference regimes (`axm.regimes`). During rollout, Typebook's global `@layer` declaration adds `axm.instruments`, and `@design-axioms/instruments/standalone.css` (alongside each standalone CSS entrypoint) begins with an explicit `@layer` preamble so hosts importing `tokens.css` or `specimen.css` without Typebook never end up with an undeclared `axm.instruments` layer appended after `axm.regimes`. At the same time, `@design-axioms/color-ui`'s remaining six Color-domain math plots (`instruments.css`) migrate from `axm.site.instruments` into `axm.instruments` alongside its temporary compatibility re-exports, keeping one clean instrument layer across both packages.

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
| Structural hairline (`-border`) | `--axm-border-decorative` (and `--axm-border-interactive` on controls) | `CanvasText` / `ButtonBorder` |
| Focus outline & links (`-accent`) | `--axm-text-link` / `--axm-border-interactive` (moving to Color's `Focus` channel once shipped) | `Highlight` / `LinkText` |
| Positive diff & string literals (`-positive`) | Provisional semantic hue bridge (`--axm-key-success-hue` / solved `.hue-success` tokens) | `CanvasText` + underline / `+` marker (never color-only) |
| Negative diff (`-negative`) | Provisional semantic hue bridge (`--axm-key-error-hue` / solved `.hue-error` tokens) | `CanvasText` + `line-through` / `−` marker (never color-only) |

Typography remains host-inheritable (`--axm-font-sans`, `--axm-font-mono`, falling back to `inherit` and `ui-monospace`) so embedded instruments match the reading host's typeface rather than hardcoding `Geist`.

Because `@design-axioms/color` currently emits solved surface, text, and border tokens (`--axm-surface`, `--axm-text-high`, `--axm-text-strong`, `--axm-text-subtle`, `--axm-text-subtlest`, `--axm-text-link`, `--axm-text-disabled`, `--axm-border-decorative`, `--axm-border-interactive`, `--axm-border-critical`, plus inheriting `@property` `--axm-hue` and `--axm-chroma`) but has not yet shipped its Stage 2 algebraic state channels or semantic diff foreground tokens, the exact positive/negative/focus mapping is tracked explicitly under [Unresolved Questions](#unresolved-questions). Under real `forced-colors: active`, diff additions and deletions must never rely on background tint alone: `<ins>` retains underline and `+ Added` labeling, `<del>` retains strikethrough and `− Removed` labeling, and toolbar/source containers draw real `1px solid CanvasText` borders.

For hosts that do not run `@design-axioms/color`, `@design-axioms/instruments/standalone.css` is generated at build time from `@design-axioms/color` so its pre-solved defaults never drift from the solver. It defines APCA-verified `--axm-*` defaults on `:root` using `light-dark()`, includes the `@layer` preamble, maps `@media (prefers-contrast: more)` and `@media (forced-colors: active)` system colors, and ships `.dark, [data-theme="dark"] { color-scheme: dark; }` alongside `[data-theme="light"] { color-scheme: light; }`. When `@design-axioms/color` utility classes (`.surface-*`, `.text-*`, `.border-*`) are not loaded on the page, `tokens.css` and `specimen.css` fall back to those inherited `--axm-*` custom properties directly (while full nested surface polarity and live Brand/Accent Atmosphere come from loading `@design-axioms/color`).

### Data-In Inspection Viewers (`<axm-json>`, `<axm-prose>`) and `EvidenceReader`

Graduating `@typebook/json` and `@typebook/prose` preserves their proven behavioral invariants while adding declarative HTML initialization for static docs and SSR.

`<axm-json>` (`AxmJsonElement`) exposes `value: unknown`, `label: string | null` (defaulting to `"JSON"`, with `null` omitting the toolbar frame for inline embedding inside `<axm-prose>`), and `identity: string | null` (where changing `identity` resets internal collection and string expansion maps cleanly across distinct records). It preserves `ResizeObserver`-driven responsive layout between inline, block, and token string presentation, bounded preview and cycle-safe non-JSON formatting, automatic detection of embedded JSON-object/array strings with original-text / structured-JSON / escape-view toggles, keyboard focus preservation across full-string toggles, and clipboard copy with polite `role="status"` feedback.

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

`evidenceReaders(root)` queries `axm-json, axm-prose`, and disclosure changes dispatch `new Event("evidence-toggle", { bubbles: true, composed: true })` so host controls stay synchronized cleanly.

### Prose-Inline and Specimen Frame Instruments

The Light-DOM half of `@design-axioms/instruments` extracts and unifies four already-proven surfaces across the Axiomatic pillars. Static token pills and APCA / status badges (`/tokens`, `/tokens.css`) migrate directly from `@design-axioms/color-ui/tokens`, keeping zero `lit` imports, `aria-hidden="true"` on decorative swatches, glyphs, and icons, real `.surface-*` / `.text-*` / `.border-*` / `.hue-*` classes for live regime inheritance, and explicit `CanvasText` Forced Colors borders. Alongside them, the zero-solver theme store (`/theme-store`) and lazy `<axm-theme-popover>` (`/theme`) migrate from `@design-axioms/color-ui` so any Axiomatic or external docs site can offer appearance (`system` / `light` / `dark`), contrast simulation (`.hc-simulate` / `.fc-simulate`), and optional Brand/Accent Atmosphere controls without pulling Color's math plot bundle.

The Light-DOM `<axm-specimen>` frame (`/specimen`, `/specimen.css`) unifies the shared structural seams currently duplicated across `axioms-site` (`src/home.ts`, `src/elements.ts`, `src/elements-specimen.ts`), `@design-axioms/layout` (`width-control.ts`), and `@design-axioms/interaction` (`.axm-proof` in `proofs.css`). Its width dial pairs a native `<input type="range">`, an editable numeric `<input type="number">`, and an optional right-edge pointer drag grip (`widthControl` / `clampWidth`), preserving native keyboard and screen-reader adjustment as well as vertical touch scrolling. Its inspection lens bar provides a mutually exclusive native radio group (`As seen` / `Structure` / `Focus` / `Agent`, or a declared subset) driving an opt-in read-only overlay layer — adopting `<axm-choice>` once RFC 0004 Slice 1 ships — while subscribing to `./theme-store` so inline Light-DOM stages inherit regime changes directly and optional same-origin iframe stages receive synchronized theme commands without per-page `MutationObserver` + `postMessage` glue.

Across `<axm-specimen>`, `<axm-json>`, and `<axm-prose>`, the optional `data-epistemic="observed" | "simulated" | "illustrative"` attribute carries Axiom 7 provenance as a machine-readable contract for captions, future DevTools honesty checks, and optional viewer chrome badges (exact visual presentation settles during Stage 2 authoring trials).

### Extraction-First v0 Slice and Rollout Sequencing

Rollout is deliberately unblocked relative to [RFC 0004](0004-web-native-elements.md). Stage 2 builds directly against published `@design-axioms/color` and `@design-axioms/layout` packages using native HTML `<fieldset>`/`<input type="radio">` and `[popover="auto"]` inside specimen chrome, then swaps those chrome controls onto `@design-axioms/elements` (`<axm-choice>`, `<axm-popover>`) once RFC 0004 Slice 1 ships.

The v0 slice is strictly extraction-first — zero net-new widget invention until the proven surfaces land cleanly:

1. Graduate `@typebook/json` and `@typebook/prose` into `@design-axioms/instruments/json` and `/prose`, replacing `--typebook-evidence-*` with `--axm-*` tokens and adding declarative `<script type="application/json">` initialization plus `standalone.css`.
2. Lift static token pills, APCA badges, `./theme-store`, and `<axm-theme-popover>` out of `@design-axioms/color-ui` into `@design-axioms/instruments` (leaving thin deprecation re-exports in `@design-axioms/color-ui` during the transition so existing consumers do not break, while Color's six math plots and `compileColorDocPage` remain permanently in `@design-axioms/color-ui`).
3. Extract the Light-DOM `<axm-specimen>` frame (width dial, lens bar, regime sync, and comparison/proof framing) from `axioms-site` (`home.ts`, `elements.ts`, `elements-specimen.ts`), Layout's `width-control.ts`, and Interaction's `.axm-proof`, proving it by adopting it in `axioms-site` and `vercel-labs/typebook`. This supplies the reusable specimen mechanics for [RFC 0004](0004-web-native-elements.md)'s interactive documentation without coupling `@design-axioms/instruments` to *HTML: The Good Parts*'s chapter layout or side-by-side HTML source presentation, which remain owned by `axioms-site`.

## Drawbacks

Admitting a split DOM model inside one package introduces real conceptual and maintenance overhead. Contributors and coding agents have to remember *which* instruments are Light DOM (`<axm-specimen>`, `<axm-theme-popover>`, static pills) and *which* are Shadow DOM (`<axm-json>`, `<axm-prose>`), and our test suite must verify Forced Colors, `.hc-simulate`/`.fc-simulate`, focus outlines, and keyboard navigation across both models in Chromium, Firefox, and WebKit.

Shadow DOM inside `<axm-json>` and `<axm-prose>` brings two additional costs. First, those viewers cannot wear `.surface-card` or `.hue-success` utility classes from the host stylesheet inside their shadow roots; they rely strictly on inherited `--axm-*` custom properties and `color-scheme`, which makes them sensitive to any gaps in Color's emitted custom-property surface (specifically positive/negative diff tokens and focus state tokens until Color's Stage 2 state algebra lands). Second, unlike 0 KB static Light-DOM token pills, `<axm-json>` and `<axm-prose>` require either JavaScript execution or explicit Light-DOM fallback markup (`<pre>`) to display content when scripts are disabled.

Shipping all v0 surfaces in one package means `lit` sits in `@design-axioms/instruments`'s `dependencies` (adding ~6 KB gzip to bundles that import `/json`, `/prose`, or `/theme`, matching [RFC 0001](0001-shared-ui-kit.md)'s tradeoff), even though static subpaths (`/tokens`, `/theme-store`, `/specimen`, and all `.css` files) import zero `lit` code. Maintaining `standalone.css` also requires a build-time generation step tied to `@design-axioms/color` so non-Axiomatic hosts never drift away from the Color solver's contrast invariants.

Graduating `@typebook/json` and `@typebook/prose` across GitHub organizations (`vercel-labs/typebook` → `design-axioms/axiomatic-instruments`) carries one-time housekeeping cost: aligning package licensing across the source repositories (Typebook's packages currently declare `Apache-2.0`, `@design-axioms/color-ui` declares `MIT`, and `@design-axioms/layout` / `@design-axioms/devtools` are dual-licensed `MIT OR Apache-2.0`), switching Typebook itself from workspace imports to the published `@design-axioms/instruments` package, and maintaining clean compatibility re-exports in `@design-axioms/color-ui` while existing beta consumers migrate.

Finally, creating a higher-level package above `@design-axioms/elements` creates a tempting dumping ground for domain-specific application widgets. Holding the strictly domain-blind boundary will require active review discipline, just as `@design-axioms/elements` requires discipline around its 5-gate rubric.

## Rationale and Alternatives

### Alternative 1: Keep Instruments in a Personal Workshop (`wycats/`) or Inside `vercel-labs/`

A tempting alternative is to place this library in a personal namespace (`wycats/`) or inside `vercel-labs/`. The genuine upside is velocity and freedom: there would be zero Axiomatic pillar governance, zero need to respect Axiomatic's cascade layer stack or domain-blind canon, and nothing stopping the same package from bundling domain-specific views like agent protocol timelines or shell turn anatomy diagrams right beside `<axm-json>`.

The fatal force against that split is split-brain duplication. `axioms.design`, Color, Layout, Interaction, and *HTML: The Good Parts* already need token pills, APCA badges, `<axm-theme-popover>`, width dials, 4-lens inspection bars, and live specimen frames inside `design-axioms/`. Putting the evidence viewers in a separate org leaves Axiomatic maintaining one docs/specimen kit while `wycats/` or `vercel-labs/` maintains a parallel evidence kit with its own `--typebook-evidence-*` token layer, recreating the exact fragmentation we are trying to cure. Putting strictly domain-blind instruments in `design-axioms/axiomatic-instruments` lets every Axiomatic doc site and every external consumer share one canonical token contract while domain-specific widgets stay cleanly in their own app repos.

### Alternative 2: Strict All-Light-DOM Model A Everywhere (No Shadow DOM)

A principled Axiomatic purist would ask: [RFC 0004](0004-web-native-elements.md) forbids Shadow DOM across `@design-axioms/elements`, and [RFC 0001](0001-shared-ui-kit.md) ripped Shadow DOM out of `Token.vue` because it broke Forced Colors in Firefox and Safari. Why not enforce strict Model A Light DOM for `<axm-json>` and `<axm-prose>` too?

The upside of all-Light-DOM is genuine uniformity: internal diff rows and JSON toolbars could wear `.surface-workspace`, `.hue-success`, and `.hue-error` classes directly, `.hc-simulate` / `.fc-simulate` ancestor selectors would work with zero bridging, and there would be only one mental model across the whole org.

What tips the working default toward a conditional Shadow-DOM extension for opaque data-in viewers is host hostility outside `axioms.design`. `<axm-json>` and `<axm-prose>` are not tiny inline `<span>` pills like `Token.vue`; they render hundreds of measured grid rows, hidden measurement spans, `<details>` trees, `<pre>` blocks, and `<ins>`/`<del>` diffs inside hosts running Tailwind Typography `.prose`, Next.js, React, and Svelte. In Light DOM, unlayered `.prose pre`, `.prose code`, `.prose ul`, and `.prose details` rules systematically vandalize a JSON tree's layout and `ResizeObserver` width measurements, while framework reconcilers fight imperative internal DOM updates. Unlike `<axm-popover>` or `<axm-specimen>`, an opaque data-in viewer never wraps authored form controls, `<label for>` bindings, or Layout children — giving it a clean, non-arbitrary boundary for extending [WEB-NATIVE-ARCHITECTURE.md](../WEB-NATIVE-ARCHITECTURE.md) Axiom 6.3 beyond host-injected tools like `<axm-devtools>`. Even so, because Forced Colors and simulation inheritance across Shadow DOM must be proven empirically, this choice stays explicitly provisional in [Unresolved Questions](#unresolved-questions).

### Alternative 3: Leave `@typebook/json` and `@typebook/prose` in `vercel-labs/typebook` and Only Unify Axiomatic's Specimen Layer

Another plausible option is to leave `@typebook/json` and `@typebook/prose` inside `vercel-labs/typebook` (perhaps publishing them as `@typebook/*`) and scope `@design-axioms/instruments` strictly to Axiomatic's token pills, regime switcher, and specimen frames. That avoids cross-org migration and keeps Typebook self-contained.

We reject this split because live specimen rigs and structured evidence viewers are two halves of one inspection loop. As our running scenario shows, the moment a specimen emits focus, event, or ARIA telemetry — or compares before-and-after behavior — the readout *is* a structured JSON payload or a prose diff. Keeping the data readers on a separate `--typebook-evidence-*` theme palette in another org guarantees visual and accessibility drift right inside the same inspection frame, and leaves operational consumers (`workbench`, `daily`, `locald-dashboard`, ASEC) stitching together two separate theming contracts.

### Alternative 4: Fold Instruments Into `@design-axioms/elements` or `@design-axioms/devtools`

We could avoid creating a new repository by adding these components to either `@design-axioms/elements` or `@design-axioms/devtools`.

Both options break well-earned package invariants. `@design-axioms/elements` exists strictly as the 5-gate, zero-config-prop, sunsettable web-native platform floor; browsers will never standardize a `<json-tree>` or `<specimen-lens-bar>`, and putting Lit-powered inspection viewers there would blow up both the 5-gate rubric and the zero-wrapper message of *HTML: The Good Parts*. `@design-axioms/devtools` exists as a read-only audit engine, Playwright/CLI runner, and host-injected overlay (devDependency-first); bundling author-facing documentation and dashboard viewers into it would conflate automated verification tooling with embedded reading surfaces.

### Alternative 5: Split Static/Specimen Tools and Lit Evidence Viewers Into Multiple Packages

We could publish separate `@design-axioms/instruments-static` (zero `lit`) and `@design-axioms/instruments-viewers` (`lit`) packages so build-time consumers never install `lit` in `node_modules`. We default to a single package with strict subpath isolation because every real documentation consumer (`axioms-site`, Typebook, pillar docs) uses both halves together, subpath exports already keep browser bundles at 0 KB of `lit` on static routes (as proven by `@design-axioms/color-ui` in [RFC 0001](0001-shared-ui-kit.md)), and one package avoids synchronized multi-package release churn while v0 is extracting.

### Doing Nothing

Doing nothing leaves `@typebook/json` and `@typebook/prose` locked as private packages with hardcoded fallback hexes, keeps generic pills and `<axm-theme-popover>` tangled inside `@design-axioms/color-ui`, and forces `axioms-site`'s upcoming *HTML: The Good Parts* chapters to pile a sixth copy of specimen framing, width dials, and lens bars into site-local scripts.

## Prior Art

Within the Axiomatic and Typebook ecosystem, this proposal synthesizes patterns already tested in production: `@typebook/json` and `@typebook/prose`'s split between pure formatting/diff modules and Lit Shadow-DOM viewers behind the `EvidenceReader` protocol, `@design-axioms/color-ui`'s zero-JS static Light-DOM token pills and lazy `<axm-theme-popover>` ([RFC 0001](0001-shared-ui-kit.md), [RFC 0002](0002-color-migration-and-cutover.md)), and `@design-axioms/devtools`'s Shadow-DOM isolation precedent ([RFC 0003](0003-feature-flags-and-devtools.md)).

Externally, three web-platform lineages sharpen the design choices here. Browser DevTools object and JSON inspectors (Chrome DevTools, Firefox Object Inspector) demonstrated inline-preview-then-expand disclosure, copy-path/value ergonomics, and nested string inspection, yet remain locked inside browser chrome. Shoelace and Lit's custom-property-pierced Shadow-DOM kits showed that CSS custom properties and `color-scheme` can bridge Shadow-DOM widgets into Tailwind and Next.js apps without `.prose` vandalism — while also demonstrating the exact pitfall we avoid by unifying on Color's solved `--axm-*` tokens instead of inventing yet another flat component palette. Finally, Storybook, Observable notebooks, MDN live samples, and Sandpack popularized interactive code specimens and sandboxed iframe rigs, but generally assume a heavy client-side runtime shell or mandatory iframe isolation; `@design-axioms/instruments` keeps prose-inline tokens at 0 KB static HTML and runs Light-DOM specimens natively on the host page whenever an isolated viewport is not required.

## Unresolved Questions

### Before Stage 2 (Design Steering & Acceptance Gates)

#### 1. Split-DOM Forced Colors and Simulation Inheritance *(Provisional Working Default)*

Our working default splits Light DOM (prose-inline pills and content-wrapping specimen frames) from Shadow DOM (opaque `<axm-json>` and `<axm-prose>` viewers) over one `--axm-*` token contract, conditionally extending [WEB-NATIVE-ARCHITECTURE.md](../WEB-NATIVE-ARCHITECTURE.md) Axiom 6.3. Before locking this split at Stage 2 acceptance, run a cross-engine spike across Chromium, Firefox, and WebKit verifying real `@media (forced-colors: active)` and `.hc-simulate` / `.fc-simulate` classes on `<html>`. `@design-axioms/color`'s CSS generator currently emits `:where(.hc-simulate) .surface-*` and `:where(.fc-simulate) .surface-*` on Light-DOM surface containers: those updated custom properties inherit into a shadow root when an ancestor wears `.surface-*`, yet shadow-internal rules cannot match `.fc-simulate` directly without non-standard `:host-context()` (forbidden by Axiom 2), and standalone hosts without `.surface-*` wrappers need root-level token overrides. If root-level simulation token overrides in Color and `standalone.css` preserve full Forced Colors and simulation legibility across all three engines, the conditional Shadow-DOM carve-out holds; if any engine breaks Forced Colors inheritance or simulation parity, fall back to Light DOM with strict `@scope` isolation (and explicit `.not-prose` host guidance).

#### 2. Cross-Repo Licensing and `@design-axioms/color-ui` Deprecation Window

Before creating `design-axioms/axiomatic-instruments`, confirm two transition commitments: licensing alignment across the graduated sources (`@typebook/json` and `@typebook/prose` are `Apache-2.0`, `@design-axioms/color-ui` is `MIT`, while `@design-axioms/layout` and `@design-axioms/devtools` use `MIT OR Apache-2.0`), and the compatibility re-export window for `@design-axioms/color-ui`'s `./tokens`, `./theme-store`, and `./theme-popover` subpaths while current beta adopters migrate.

### During Stage 2 (Implementation & Empirical Calibration)

#### 1. Exact `--axm-*` Semantic Token Mapping and Tailwind `.prose` Resilience

Because `@design-axioms/color` does not yet emit solved `--axm-positive`, `--axm-negative`, or algebraic `Focus` state tokens (tracked as the Stage 2 Color prerequisite in [RFC 0004](0004-web-native-elements.md)), settle the interim token names and fallback strategy in `evidenceStyles` and `standalone.css` so instruments adopt Color's final state tokens without a breaking rename. In parallel, test Light-DOM `<axm-specimen>` inside a real Next.js + Tailwind Typography host (such as ASEC) to establish whether `@scope (.axm-specimen) to (.axm-specimen-stage)` inside `@layer axm.instruments` suffices or whether `.not-prose` wrapping is mandatory in practice (and worth a DevTools advisory).

#### 2. Dual-Surface Authoring Contract and Empirical Agent-Trial Authoring Canon *(Provisional Working Default)*

Once the extraction-first v0 elements exist, two authoring seams should be settled empirically rather than by upfront speculation. First, finalize the Light-DOM fallback convention for JS-off readers of `<axm-json>` and `<axm-prose>` and verify whether keeping Typebook's `text` and `previous` property names (with `previous` defaulting to `null` for single-document reading) reads cleanly across declarative JSON payloads and reactive JS dashboards.

Second, run clean-room fresh-agent authoring trials modeled on [RFC 0004](0004-web-native-elements.md)'s 6-run pilot across documentation and debug-dashboard prompts. Giving authors and coding agents clean `<axm-json>`, `<axm-prose>`, and `<axm-specimen>` tags creates a real risk of "card-soup" — gratuitous raw JSON dumps replacing concise prose, or illustrative snapshots presented like live telemetry. Recurring structural mistakes (such as omitting `data-epistemic` or dropping JS-off fallbacks) should feed back into element defaults and DevTools checks, while recurring editorial mistakes (over-embedding viewers where prose suffices) should shape the published content-authoring canon.

#### 3. Inline Light-DOM vs. Same-Origin Iframe Mode in `<axm-specimen>`

Most specimens (`axioms.design` homepage, Color/Layout examples, Interaction proofs) compose best as inline Light DOM inside `.axm-specimen-stage`, whereas viewport-edge popover flipping, `@media` queries, and isolated top-layer focus experiments (`src/elements-specimen.ts`) require a real browsing context (`<iframe>`). During Stage 2 extraction, determine whether `<axm-specimen>` should accept an optional `src` attribute speaking a documented `SpecimenCommandMessage` / `SpecimenStateMessage` protocol, or keep iframe orchestration in a separate subpath (`@design-axioms/instruments/specimen-frame`) — splitting it out if iframe messaging code adds meaningful weight to inline-only specimen pages.

## Future Possibilities

Once the extraction-first v0 slice is proven across `axioms-site`, Typebook, and at least one operational dashboard, three natural extensions fit cleanly inside the same domain-blind boundary without broadening scope into app widgets. Pairing `<axm-json>` with a structural object/array diff mode would complement `<axm-prose>`'s word- and block-level text comparison. Extracting the generic pieces of `@design-axioms/layout`'s `source-panel.ts` (width-aware printing, roving keyboard navigation over named nodes, and linked specimen highlighting) could become an opt-in subpath if a second pillar or external consumer needs linked code-to-specimen inspection. Finally, a Typebook build-time compiler plugin could automate the Light-DOM static fallback inside declarative `<axm-json>` and `<axm-prose>` blocks using the pure `presentation.ts` and `reading.ts` modules, giving authors zero-JS static snapshots without hand-duplicating markup.
