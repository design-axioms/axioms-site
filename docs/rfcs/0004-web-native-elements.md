---
stage: proposal
---

# RFC 0004: Web-Native Elements and HTML: The Good Parts

## Summary

Establish an architectural consolidation of the modern web platform's Baseline 2026 good parts through two distinct, paired deliverables: a self-contained **"HTML: The Good Parts"** documentation and catalog system (covering plain native HTML, styled native CSS contracts, Light-DOM relation hosts, and navigation recipes as one coherent world), and an installable package — provisionally **`@design-axioms/elements`** — shipping only the CSS and Light-DOM custom-element contracts that plain HTML cannot hold on its own.

Rather than building another UI component library or wrapping every popular widget name, `@design-axioms/elements` layers directly over `@design-axioms/color`, `@design-axioms/layout`, `@design-axioms/interaction`, and `@design-axioms/devtools` under one project-wide **Model A** composition rule. Multi-element interactive relations that lack a native HTML host become cohesive **Light-DOM `<axm-*>` custom elements** (led by `<axm-popover>`, with `<axm-choice>` as a provisional host tested against a native `<fieldset>` CSS contract in the Stage 1→2 pilot, and `<axm-hint>` and `<axm-tabs>` qualified against real consumers). Single leaf controls and HTML's own native relation hosts (`<dialog>`, `<details>`, `<fieldset>`, `<select>`, `<input>`, `<button>`) remain styled native HTML governed by `@layer axm.elements` and Baseline `@scope`. Zero Shadow DOM is used anywhere in the authoring surface.

Plain native HTML chapters (destination navigation, `<search>`, fields, ranges, status announcements, list reordering) remain first-class peers in *HTML: The Good Parts* rather than second-class rejections, and document-level navigation stays strictly orthogonal under a reserved **`@design-axioms/navigation`** boundary.

In practice, replacing ad-hoc popover wiring (manual `visualViewport` math, scroll/resize listeners, `Escape` interception, and blanket focus restoration) with a Model A relation host yields standard Light-DOM HTML that works before JavaScript loads and composes cleanly with Color and Layout:

```html
<!-- Before: native popover still paired with ~60 lines of viewport math,
     scroll/resize listeners, Escape preventDefault(), and body-focus hijacks -->
<button type="button" popovertarget="svc-7-opts" aria-haspopup="dialog" aria-expanded="false">
  Log options
</button>
<div id="svc-7-opts" class="options-panel" popover="auto" role="dialog"
     style="left: 12px; top: 12px" onkeydown="…" ontoggle="…">
  …
</div>

<!-- After: Model A Light-DOM relation host with implicit invoker anchor,
     scoped top-layer CSS, logical position-area flip fallbacks, and Color surface tokens -->
<axm-popover>
  <button type="button" popovertarget="svc-7-opts">Log options</button>
  <dialog id="svc-7-opts" popover="auto" aria-labelledby="svc-7-opts-title"
          data-axm-enclosure="card" class="surface-raised text-strong border-interactive">
    <h3 id="svc-7-opts-title">Log options</h3>
    <label><input type="checkbox" autofocus> Raw output</label>
    <button type="button">Download JSON</button>
  </dialog>
</axm-popover>
```

## Motivation

By December 2026, browsers have paved a remarkable stretch of the platform cow-paths described in [MANIFESTO.md](../MANIFESTO.md). Native top-layer overlays (`popover="auto"`, `popover="hint"`, `<dialog closedby>`), declarative invokers (`command`/`commandfor`, `popovertarget`), CSS Anchor Positioning with implicit anchors, `@starting-style`, `@scope`, `:open`, `ToggleEvent.source`, `field-sizing: content`, and cross-document `@view-transition` are all Baseline. In principle, teams no longer need JavaScript overlay managers, focus traps, `z-index` ladders, or portal libraries to build solid interfaces.

In practice, both coding agents and experienced engineers consistently fail to land on clean Baseline 2026 markup. Ask an unprimed agent to "build a popover" — or even "build a popover using Baseline 2026" — and 2018 training-data gravity pulls the output back toward Floating-UI positioning scripts, `z-index: 9999`, manual `Escape` handlers, `role="menu"` `<div>`s, and `opacity` text dimming. Naming the exact platform primitives ("Baseline 2026 popovers, CSS anchor positioning, and command invokers") gets roughly 95% of the way to clean code, yet the remaining 5% consists of subtle cross-domain seams that repeatedly break in production: forgetting the UA `inset` reset on top-layer popovers, mixing logical and physical keywords inside `position-area`, dropping panel boundaries under Windows `forced-colors: active`, leaking global `anchor-name` identifiers across repeated table rows, or relying on Chromium-only `overlay: auto` exit transitions that break in Firefox and Safari.

Prose recipes alone have already failed to hold this canon inside Axiomatic's own repositories:

- **Stale guidance:** `pillars/interaction/docs/PATTERNS.md` still teaches imperative `showModal()` click handlers instead of declarative `command`/`commandfor` invokers, alongside `opacity: 0.55` on `aria-disabled` controls. (For popovers specifically, either `popovertarget` or `command="toggle-popover" commandfor` is canonical; for modal `<dialog>`, `command="show-modal"` and `command="request-close"` replace imperative script glue.)
- **Divergent disabled styling:** Three incompatible disabled opacities coexist across the workspace — `0.55` in `PATTERNS.md`, `0.46` in `src/site.css`, and `0.42` in `pillars/color/packages/ui/src/theme-popover.css` — despite [devtools-diagnostics.md](../canon/devtools-diagnostics.md) flagging opacity dimming as an escape hatch.
- **Duplicate segmented-radio implementations:** Four separate copies of styled native radio groups have drifted apart across `pillars/color/packages/ui/src/controls.css` (`.seg-radio`), `theme-popover.css` (`.theme-regime-choice`), `pillars/interaction/documentation/components/source/proofs.css` (`.axm-seg-radio`), and `PATTERNS.md` (`.mode-pill`).
- **Incompatible anchor-positioning dialects:** Three distinct anchor patterns exist across `pillars/layout/packages/layout/internal/more.css` (named anchor with `inset-block-start: anchor(bottom)`), `.picker-popover` in `src/site.css` (named anchor with `position-area`), and script-assigned `anchor-name` properties in `src/home.ts` and `src/why.ts` — none using the implicit invoker anchor.
- **Manual overlay glue on top of native popovers:** In `locald-dashboard`, `LogOptions.svelte` already adopts `$props.id()`, `popovertarget`, and `popover="auto"`. Yet without a shared Axiomatic contract, the component still carries sixty lines of manual `window.visualViewport` bounds calculation, `window`/`document`/`visualViewport` scroll and resize listeners, an `Escape` handler calling `event.preventDefault()` and `event.stopPropagation()`, and a `toggle` listener that forces focus back onto the trigger whenever `document.activeElement === document.body` — fighting the browser's own light-dismiss focus semantics.

What is missing is not another UI component library, nor an attempt to rebuild ARIA roles or chase every popular widget name. Axiomatic already has [Principle 6](../MANIFESTO.md#6-not-every-pillar-should-be-a-javascript-library) guarding against shadow-platform widget runtimes. What the constellation needs is an **architectural consolidation of the modern web's good parts**: a thin, framework-agnostic composition surface layered directly on `@design-axioms/color`, `@design-axioms/layout`, `@design-axioms/interaction`, and `@design-axioms/devtools`, paired with a self-contained reference book that teaches clean modern HTML and Axiomatic extensions as one coherent system.

## Guide-Level Explanation

### "HTML: The Good Parts" as North Star

Most web component documentation assumes the browser's native language is an untidy legacy substrate best hidden behind wrapper components — or else publishes a sparse list of tips linking out to legacy MDN and specification pages that carry thirty years of superseded habits alongside modern APIs. Either approach drops the author back into the 2018 attractor.

This RFC takes a different north star: **"HTML: The Good Parts"** — a self-contained, soup-to-nuts constellation reference and machine-readable catalog on `axioms.design` that teaches clean Baseline 2026 HTML together with Axiomatic's surface, layout, element, and navigation contracts as one coherent world. **`@design-axioms/elements` is strictly the installable package implementing the Bin A1 custom-element hosts and Bin A2 CSS contracts inside that book.** Plain native HTML chapters (Bin B) and navigation recipes live as equal chapters in *HTML: The Good Parts* without needing wrapper code in `@design-axioms/elements`. The admission rubric does not decide whether a pattern deserves documentation; it decides *which chapters need an installable Axiomatic host or stylesheet contract* and *which chapters teach native HTML composed directly with Color and Layout*.

### Model A: Light DOM, `@scope`, and Zero Shadow DOM

When a pattern *does* need a package contract, `@design-axioms/elements` applies **Model A** — now established as a constellation-wide assumption in [WEB-NATIVE-ARCHITECTURE.md](../WEB-NATIVE-ARCHITECTURE.md) (Axiom 6.3):

1. **Multi-element interactive relations without a native HTML host** become cohesive **Light-DOM custom elements (`<axm-*>`)**. A popover trigger and its top-layer panel, a hint trigger and its hint surface, or a set of tabs and panels travel together as one logical relation, yet HTML offers no single enclosing element for them. A Light-DOM `<axm-*>` host gives that relation an explicit DOM boundary for scoping CSS (`anchor-scope`, `@scope`), validating local ownership, and carrying any sunsettable Baseline-track bridge.
2. **Single leaf controls and HTML's own native relation hosts** stay styled native HTML governed by `@layer axm.elements` and Baseline `@scope` (with donut lower bounds, Baseline March 2026). HTML already gives `<dialog>`, `<details>`, `<fieldset>`, `<select>`, `<input>`, and `<button>` their own structural hosts and built-in algorithms; wrapping them in `<axm-button>` or `<axm-dialog>` would add symmetry wrappers with zero behavioral necessity.
3. **Zero Shadow DOM.** Even as `ShadowRoot.referenceTarget` progresses on the Baseline track (WHATWG Stage 3, shipped in Chrome 152, positive from Mozilla, behind flags in WebKit), it only addresses cross-root IDREF forwarding. It does **not** dissolve Shadow DOM's cascade wall against `@design-axioms/color` `.surface-*` inheritance and global `@layer` ordering, does **not** fix `<form>` participation without `ElementInternals` proxying, and does **not** fix `NavigateEvent.sourceElement` (which currently fails 0/3 engines inside shadow trees on WPT). Shadow DOM stays reserved strictly for epistemically isolated host-injected tools like `<axm-devtools>` ([RFC 0003](0003-feature-flags-and-devtools.md)).

Because Model A is a project-wide assumption, every lower pillar honors `<axm-*>` Light-DOM hosts natively: Color's `.surface-*`, `.text-*`, and algebraic state utilities cascade right through the host without piercing hacks; Layout treats `<axm-*>` relation hosts cleanly inside `Cluster`, `Switcher`, and `More` panel moves so moving an `<axm-popover>` into an overflow menu never splits its trigger from its panel; and DevTools findings on ad-hoc markup point directly to the canonical `@design-axioms/elements` contract.

#### The SSR and ID-Binding Invariant

Choosing Light DOM over Shadow DOM comes with one discipline that must be explicit from day one: **Light DOM and CSS `@scope` do not create an HTML ID namespace.** If `<axm-popover>` waited until `connectedCallback()` to mint an `id` and wire `popovertarget` or `commandfor`, server-rendered buttons would be completely inert until JavaScript downloaded and executed — violating pre-upgrade usability.

The authoring rule is therefore to bind an instance identity **once** in SSR or templates and derive the native attributes together. Frameworks like Svelte already provide `$props.id()`; JS template and component runtimes can optionally use a tiny stateless helper such as `popoverParts(instanceId)` (`const { trigger, panel } = popoverParts(id)` spread onto elements, returning `{ popovertarget: id }` and `{ id, popover: "auto" }`), while plain server-rendered HTML simply writes the matching `id` and `popovertarget`/`commandfor` pair directly. At upgrade time, `<axm-*>` hosts that register runtime behavior validate that their owned parts resolve inside the nearest enclosing host boundary without mutating or clobbering any nested `<axm-*>` host inside their content.

### Running Scenario: A Service Row in a Developer Dashboard

To see how the pieces compose without friction, consider a repeated **service row in a developer dashboard** modeled directly on `locald-dashboard`'s service list and `LogOptions.svelte`. Each row sits inside a scrolling list where rows near the top, bottom, left, and right viewport edges render identical controls, and each row combines three distinct user intents:

1. **Row-scoped actions beside the trigger (`<axm-popover>`):** Clicking "API actions" opens a compact menu anchored to that row's button.
2. **A local log-format preference (`<axm-choice>`):** Switching between `Text` and `Raw` log rendering inside the row without submitting or leaving the page.
3. **A blocking rename task (native `<dialog>`):** Opening a modal form from inside the row to rename the service, where accidental outside clicks should not discard unsaved edits.

```html
<article class="service-row surface-card" data-axm="Switcher" data-axm-attachment="related">
  <header>
    <h3>api</h3>
    <span class="text-subtle">Running · port 4100</span>
  </header>

  <!-- 1. Local preference: native radios inside provisional <axm-choice> + Layout Switcher -->
  <axm-choice>
    <fieldset>
      <legend class="sr-only">Log format for api</legend>
      <div data-axm="Switcher" data-axm-attachment="fused">
        <label data-axm-atom>
          <input type="radio" name="format[r7]" value="text" checked autocomplete="off">
          Text
        </label>
        <label data-axm-atom>
          <input type="radio" name="format[r7]" value="raw" autocomplete="off">
          Raw
        </label>
      </div>
    </fieldset>
  </axm-choice>

  <!-- 2. Repeated row popover: implicit invoker anchor + logical flip + atomic Light-DOM host -->
  <axm-popover>
    <button type="button" popovertarget="r7-actions">API actions</button>
    <div id="r7-actions" popover="auto" data-axm-enclosure="card"
         class="surface-raised text-strong border-interactive">
      <ul data-axm="Stack" data-axm-attachment="tight">
        <li><a class="text-link" href="/services/api/logs">View logs</a></li>
        <li><button type="button" command="show-modal" commandfor="r7-rename">Rename service</button></li>
        <li><button type="button">Download JSON</button></li>
      </ul>
    </div>
  </axm-popover>
</article>

<!-- 3. Blocking modal task: native <dialog> styled by @layer axm.elements -->
<dialog id="r7-rename" closedby="closerequest" aria-labelledby="r7-rename-title"
        class="surface-card text-strong border-interactive">
  <h2 id="r7-rename-title">Rename api</h2>
  <form method="post" action="/services/api/rename" data-axm="Stack" data-axm-attachment="related">
    <label>
      Service name
      <input name="name" value="api" required autofocus>
    </label>
    <div data-axm="Cluster" data-axm-attachment="related">
      <button type="submit">Save</button>
      <button type="button" command="request-close" commandfor="r7-rename">Cancel</button>
    </div>
  </form>
</dialog>
```

Notice what each piece proves when repeated across twenty rows:

- **The `<axm-popover>` rows compose cleanly at any viewport edge.** The invoker's implicit anchor binds each button directly to its own panel without global `anchor-name` collisions, and `<axm-popover>` keeps trigger and panel together as one Light-DOM member so Layout containers (including `More` overflow panels) never detach them. Scoped top-layer CSS resets UA `inset`, applies logical `position-area` flip fallbacks and viewport clamping, and supplies a real `1px` edge under `forced-colors: active` (since Color's `.border-interactive` sets `border-color` only). Dismissing onto another row's input leaves focus on that input with zero manual `Escape` or `visualViewport` code; applications with genuine open-time work (such as refreshing live job status on open) listen to the native `toggle` event.
- **The segmented choice works on first paint.** Wrapping `<label>` elements around native `<input type="radio">` inputs eliminates two extra ID pairs per row, guarantees full-box hit targets for iOS VoiceOver touch exploration, and hands arrow navigation, mutual exclusion, reset, and submission directly to HTML. Layout `Switcher` handles narrow-container wrapping, while Color's algebraic state utilities render distinct `Focus`, `Selection`, and `Focus + Selection` rings across every contrast regime. (Whether `<axm-choice>` needs a Light-DOM host element around `<fieldset>` or collapses into a Bin A2 `<fieldset>` CSS contract is tested directly in the Stage 1→2 pilot.)
- **The modal `<dialog>` needs no `<axm-dialog>` wrapper.** The button inside the popover invokes `<dialog id="r7-rename">` via `command="show-modal" commandfor="r7-rename"` across element boundaries, `closedby="closerequest"` prevents accidental backdrop clicks from discarding edits while keeping `Escape` and Android Back working, `<form method="post">` submits cleanly without JavaScript, and `command="request-close"` cancels natively. Wrapping `<dialog>` in `<axm-dialog>` and deleting `<axm-dialog>` leaves every native behavior intact — proving that a scoped CSS contract is the exact right abstraction level here. (When a specific navigation removes a dialog's opener, choosing a fallback focus destination remains an application-level continuation policy.)

### The Unified 5-Gate Admission Rubric

To prevent `@design-axioms/elements` from drifting into either an arbitrary widget grab-bag or an ideological "zero custom elements ever" stance, every candidate passes through five ordered gates. The first gate that fails determines the candidate's disposition:

| Gate | Core Question | If It Fails |
| :--- | :--- | :--- |
| **Gate 1 — Intent** | Does this correspond to one unambiguous user intent with a crisp deciding question separating near neighbors? | Split into distinct intents (e.g., "Tabs" → destination nav vs. local choice vs. in-place panels; "Tooltip" → accessible label vs. supplemental hint vs. essential popover). |
| **Gate 2 — Web-Native Convergence** | Does every load-bearing behavior run on a Baseline feature, a Baseline-track feature (even in development, where finalizing the standard refines shipping implementations), or an empirically de-facto web-native contract with a plain-HTML pre-upgrade floor and zero app-owned data/filtering state — *iff* consolidating or bridging makes composition cleaner? (Refines [MANIFESTO.md](../MANIFESTO.md) Principle 6 via [WEB-NATIVE-ARCHITECTURE.md](../WEB-NATIVE-ARCHITECTURE.md) §4.1.) | **Bin C — Out of Scope** (composite widgets requiring app-owned filtering, selection, or menu/toolbar state machines such as combobox, ARIA `menu`/`toolbar`, or toast queues). |
| **Gate 3 — Residual Seam (Deletion Test)** | Remove the proposed abstraction from two realistic instances. After Color owns surfaces/state channels and Layout owns grouping/fit/density, does a reusable multi-rule UA-reset, cross-domain geometry, or Forced-Colors seam remain that Interaction/DevTools can substantiate (exceeding §4 Q6's ~20-line recipe threshold)? | **Bin B — Plain HTML Chapter** in *HTML: The Good Parts* (taught directly with Color/Layout utilities and short copyable recipes). |
| **Gate 4 — Host Boundary (Model A)** | Does HTML already provide a native element hosting this relation (`<dialog>`, `<details>`, `<fieldset>`, `<select>`, `<input>`), or do related elements travel together with no native host element? | If HTML already provides the host → **Bin A2 — Styled Native Leaf CSS Contract** (`@layer axm.elements` + `@scope`). |
| **Gate 5 — Light-DOM Composition & Consumer Proof** | Does it compose as one Light-DOM node for Layout & Color, keep native children/events/forms directly addressable, preserve an honest pre-upgrade floor, need zero behavioral config props (`variant`/`size`/`placement`/`onOpenChange`), and serve ≥2 distinct consumer apps covering ≥3 distinct product intents? | Redesign to remove wrapper state/props; if the contract is sound but consumer proof is not yet met, keep it **Deferred (App-Local)** until qualified. |

#### Cold-Tracing Popover Through All Five Gates

A good rubric should discover `<axm-popover>` organically without special-casing it:

- **Gate 1 (Intent):** "Reveal a transient, non-blocking surface anchored to an invoking control." Crisp boundary against near neighbors: if it blocks the page or guards unsaved edits, use modal `<dialog>`; if it is purely supplemental non-interactive description, use `<axm-hint>`; if it navigates to another URL, use `<a href>`. **Pass.**
- **Gate 2 (Convergence):** Built on Baseline `popover="auto"`, `popovertarget` / `commandfor`, implicit invoker anchors, logical `position-area` + `position-try-fallbacks`, `:popover-open`, `ToggleEvent.source`, and `@starting-style`. **Pass.**
- **Gate 3 (Residual Seam):** Deleting the contract from real dashboard popovers forces every author to reassemble five cross-domain CSS invariants at once — UA `inset` reset, logical flip fallbacks, viewport bounding with internal scroll, a Forced Colors `1px` edge, and defensive `anchor-scope: all` whenever an author opts into a named anchor — all objectively detectable by DevTools/Interaction probes. **Pass.**
- **Gate 4 (Host Boundary):** The invoking `<button>` and its `[popover="auto"]` (or `<dialog popover="auto">`) panel travel together as one interactive relation with no native enclosing HTML element. Without a Light-DOM host, Layout containers such as `Cluster`, `Switcher`, and `More` have no single node to group or move atomically, and CSS `@scope` has no enclosing boundary tying trigger and panel together. **Pass → Model A Light-DOM host.**
- **Gate 5 (Light-DOM & Consumer Proof):** Light DOM preserves implicit invoker anchoring, Color `.surface-raised`, and Layout `More` panel moves; pre-upgrade HTML opens, light-dismisses, and restores focus natively; requires zero `placement` or `onOpenChange` props; serves real consumers across `locald-dashboard`, `daily`, `axioms-site`, `@design-axioms/color-ui` (`<axm-theme-popover>`), and `@design-axioms/layout` (`More`) for action lists, floating preferences, and non-modal task panels. **Pass → Bin A1 (`<axm-popover>`).**

### Why Navigation Stays Strictly Orthogonal

When authors distinguish "Tabs" from "Destination Navigation", a natural follow-up arises: should `@design-axioms/elements` also own client-side routing or latent HTML navigation? The answer is **no — navigation is strictly orthogonal**, for two structural reasons.

First, scope: `@design-axioms/elements` governs local elements and multi-element relations that can be instantiated twenty times on one page. Navigation is a **window/document singleton** spanning `window.navigation`, session history, `<title>`, scroll restoration, bfcache, and cross-document View Transitions. Second, coexistence: three of Axiomatic's primary dogfooding apps (`daily`, `locald-dashboard`, and `exo3/ui`) run on SvelteKit, which already owns document routing. Bundling navigation management into `@design-axioms/elements` would create immediate friction for every SvelteKit, Astro, or Rails/Turbo consumer that simply wants `<axm-popover>` and `<axm-choice>`.

Moreover, December 2026 inverts the old SPA-by-default assumption. Ordinary `<a href>` links combined with `@view-transition { navigation: auto; }`, `<link rel="expect" blocking="render">`, `navigation.activation`, and `hasUAVisualTransition` now deliver app-grade page continuity across real multi-page documents with zero router JavaScript. Where an application genuinely needs in-document arrival interception — such as `typebook`'s `code-callout-navigation.ts` keeping real fragment URLs and browser history while revealing folded code callouts — that capability belongs in a separate, opt-in boundary reserved as **`@design-axioms/navigation`** (deliberately avoiding `routing`, which triggers meta-framework data-loader gravity the same way `ui` triggers component-toolkit gravity).

## Reference-Level Explanation

### Package and CSS Contract Anatomy

`@design-axioms/elements` ships two surfaces — a layered stylesheet (`@design-axioms/elements/styles.css`) and tiny, selectively imported Light-DOM custom-element definitions for Bin A1 hosts that carry runtime behavior:

- **Zero behavioral host attributes:** `<axm-*>` hosts take zero configuration attributes (`variant`, `size`, `placement`, `open`). Native attributes (`popover`, `popovertarget`, `commandfor`, `checked`, `disabled`, `aria-*`), CSS properties (`position-area`), and Color/Layout classes live directly on the native child elements.
- **Scoped CSS opt-in and donut lower bounds:** Bin A2 contracts style native elements inside `@layer axm.elements` using Baseline `@scope` rules with explicit donut lower bounds so styles never leak into nested author content — for example, `@scope (dialog) to (dialog > *)` for modal chrome, `@scope (details) to (details > :not(summary))` for disclosure chrome, and `@scope (axm-popover) to ([popover] *)` for popover layout seams. Applications opting into Axiomatic's global `@layer` stack import the layered sheet (so `axm.regimes` always sits above application styles); standalone or unlayered pages can import the unlayered entry, matching `@design-axioms/color`'s opt-in layering convention in [WEB-NATIVE-ARCHITECTURE.md](../WEB-NATIVE-ARCHITECTURE.md) (Axiom 6.1).
- **Minimal runtime budget per Bin A1 host:**
  - `<axm-popover>` requires **zero production runtime JavaScript** for ordinary implicit-anchor popovers (its tag acts as a semantic Light-DOM CSS and Layout grouping boundary, with part-ownership validation running in `@design-axioms/devtools` or optional dev-mode registration).
  - `<axm-choice>` is **provisional Bin A1 / candidate Bin A2**: zero keyboard or synthetic-event listeners; the Stage 1→2 pilot tests whether a Light-DOM host element is needed for `<fieldset>` + Layout `Switcher` composition and bfcache visual sync, or whether Choice collapses cleanly into a Bin A2 `<fieldset>` CSS contract.
  - `<axm-hint>` and `<axm-tabs>` register lightweight Light-DOM custom elements strictly where qualified consumers need their respective B1(b)/B1(c) coordination.

### Re-Distilled Roster and Dispositions

Every entry below is grounded in live **December 29, 2026** WebDX (`api.webstatus.dev`), MDN BCD, and `wpt.fyi` stable results (**Chrome 159 / Firefox 162 / Safari 27.3**).

| Disposition | Entries | Ship Timing & Qualification Gate |
| :--- | :--- | :--- |
| **Bin A1 — Light-DOM `<axm-*>` Relation Hosts** *(installed via `@design-axioms/elements`)* | `<axm-popover>`, `<axm-choice>` *(provisional)*, `<axm-hint>` *(qualify)*, `<axm-tabs>` *(qualify)* | `<axm-popover>` leads Stage 2; pilot settles `<axm-choice>` vs. `<fieldset>` Bin A2; `<axm-hint>` and `<axm-tabs>` qualify against real consumers before shipping. |
| **Bin A2 — Styled Native Leaf CSS Contracts** *(installed via `@design-axioms/elements`)* | Modal `<dialog>`, Disclosure (`<details>`), Switch, Progressive `<select>`, Text controls, Button / Toggle Action, Status Banner | Ship CSS contracts alongside Bin A1; zero custom elements, zero behavioral JS. |
| **Bin B — Plain HTML Chapters** *(taught in *HTML: The Good Parts* alongside Bin A1/A2)* | Destination Navigation, `<search>`, Field, Range, Status (`role="status"` + `ariaNotify()`), Reorder, Link / Card / Badge | First-class chapters in *HTML: The Good Parts* with DevTools/Interaction audit pairing; zero package wrapper (below Gate 3 / §4 Q6 threshold). |
| **Bin C — Explicitly Out of Scope** | Combobox / Command Palette, ARIA `menu`/`menubar`/`toolbar`, Toast Queue managers, Data Grids, Trees, Date Pickers, Drag-Sort physics, Rich Text editors, Focus-trap / Portal / Z-index utilities, Framework wrapper suites | Outside Axiomatic's mandate under Principle 6 (as refined by §4.1) and Gate 2 / Gate 5. |

#### Bin A1 — Light-DOM `<axm-*>` Relation Hosts

1. **`<axm-popover>` (initial — primary candidate):**
   Covers both ordinary action lists (`<div popover="auto">` with a `<ul>` of buttons/links, never `role="menu"` unless full menu keyboard semantics exist) and named non-modal floating tasks (`<dialog popover="auto" aria-labelledby="...">` with explicit `autofocus`, noting `<dialog popover>` does not set `dialog.open` or participate in `<form method="dialog">`). Relies on implicit invoker anchoring (`popovertarget` or `command="toggle-popover" commandfor`), `:popover-open` for the showing state (distinct from `:open`, which matches `<dialog open>`, `<details open>`, and open pickers rather than showing popovers), `ToggleEvent.source` (Baseline `2026-05-11`), UA `inset: auto` reset, logical `position-area` with `position-try-fallbacks`, viewport clamping with internal scroll, `@starting-style` entry transitions gated on `prefers-reduced-motion`, an explicit `1px` Forced Colors border, and defensive `anchor-scope: all` if an author or Layout opts into a named anchor. Must **not** rely on Chromium-only `overlay: auto` for exit transitions. Pre-upgrade floor: 100% functional opening, light-dismiss, and native conditional focus restoration with zero JavaScript.

2. **`<axm-choice>` (provisional Bin A1 / candidate Bin A2 — subject to Stage 1→2 pilot):**
   Unifies the four divergent segmented-radio implementations currently drifted across Color UI, Interaction proofs, `PATTERNS.md`, and site CSS. Wraps `<fieldset><legend>` + native `<input type="radio">` (single choice) or `<input type="checkbox">` (independent multi-choice) composed with `@design-axioms/layout` `Switcher`, enforcing `min-inline-size: 0` on `<fieldset>`, full-box `appearance: none; position: absolute; inset: 0;` hit targets for iOS VoiceOver touch exploration, and `:has(input:checked)` visual states consuming Color's algebraic state channels. Because HTML already supplies `<fieldset>` as a native host (Gate 4), the Stage 1→2 pilot explicitly tests whether an `<axm-choice>` custom-element boundary solves real Layout `Switcher` / bfcache-sync friction or collapses cleanly into a Bin A2 `<fieldset>` CSS contract.

3. **`<axm-hint>` (qualify in Stage 2):**
   Built on Baseline `popover="hint"` (Baseline Newly Available `2026-12-14`, Safari 27.3, WPT 0.75; `WebKit/standards-positions#305` `position: support`) so supplemental hints use the separate hint stack without dismissing open `popover="auto"` panels. Its pre-upgrade floor uses explicit keyboard and touch activation (`popovertarget` + `aria-describedby`). Because `WebKit/standards-positions#464` is `position: oppose` on `interestfor` (Chromium 149 only), `<axm-hint>` **cannot** rely on a guaranteed B4 sunset for `interestfor`: during Stage 2 qualification (testing standalone help triggers and linked code references where clicking the link must still navigate), we will explicitly decide whether `<axm-hint>` ships *without* hover/focus JS (pure explicit `popover="hint"`) or admits a minimal, touch- and gaze-safe B1(c) de-facto progressive interest listener that yields to native `interestfor` if browsers ever converge.

4. **`<axm-tabs>` (provisional — qualify before shipping):**
   Covers genuine in-place tabbed panels (`tablist` ↔ `tab` ↔ `tabpanel`) where destination URLs (`<nav><a href aria-current="page">`) and local preference radios (`<axm-choice>` or zero-JS radios + `:has(:checked)` panels) do not fit. Unlike Bin C composite widgets (`combobox`, `menu`, `toolbar`), tabs carry a clean server-rendered plain-HTML pre-upgrade floor (`<nav><a href="#panel-id">` paired with readable `<section id="panel-id">` regions or `hidden="until-found"` panels) and zero app-owned filtering or data state. At upgrade, once all local link/section pairs resolve inside the nearest `<axm-tabs>` host, it installs ARIA tab roles, `aria-controls`/`aria-labelledby`, manual activation (Arrow keys explore; `Enter`/`Space` commits, per Axiom 5), incoming `#hash` arrival handling, and roving focus — a B1(b)/B1(c) bridge sunsetting onto `focusgroup` (currently Chromium 150 only) once converged. Qualify against real multi-pane consumers (such as a browser-workspace switcher with a shared search bar and a code-inspector pane) before committing to ship.

#### Bin A2 — Styled Native Leaf CSS Contracts (`@layer axm.elements` + `@scope`)

All Bin A2 contracts earn package stylesheets because they eliminate repeated multi-rule UA resets, geometry traps, or Forced-Colors edge gaps across apps (exceeding §4 Q6's short-recipe threshold) with zero custom elements and zero runtime JavaScript:

- **Modal `<dialog>`:** Styles `<dialog closedby="closerequest"|"any">` invoked via `command="show-modal"` and dismissed via `command="request-close"` (or `<form method="dialog">`). Owns `::backdrop`, viewport max-size caps with internal scroll, `@starting-style` entry transitions gated on `prefers-reduced-motion`, and an explicit `1px` Forced Colors border. `<axm-dialog>` failed the Gate 3/Gate 4 deletion test because deleting the wrapper leaves opening, naming, modality, `Cancel`, and `<form method="post">` submission intact; pre-Dec-2026 Safari 27.3 `closedby` tail policy is tracked under Unresolved Questions.
- **Disclosure (`<details>`):** Styles `<details>` and exclusive `<details name="...">`, normalizing `::-webkit-details-marker`, `::details-content`, and `:open`, with progressive `@supports (interpolate-size: allow-keywords)` height animation strictly gated on `@media (prefers-reduced-motion: no-preference)`. Paired with Interaction's `no-nested-interactive` rule on `<summary>`.
- **Switch:** Styles `<label><input type="checkbox" role="switch">`, deliberately avoiding the Safari-only `switch` HTML attribute trap while remaining compatible if it converges. Eliminates `forced-colors.switch-boundary` from [devtools-diagnostics.md](../canon/devtools-diagnostics.md) via a real `1px solid CanvasText` track border under `@media (forced-colors: active)`, plus coarse-pointer target sizing.
- **Progressive Select (`<select>`):** Styles native `<select>` cleanly across all engines and layers progressive `@supports (appearance: base-select)` rules (`::picker(select)`, `<selectedcontent>`) for supporting browsers. Because Firefox holds out and Safari 27.3 stable WPT sits at `0.37`, pure CSS progressive enhancement preserves rock-solid native `<select>` everywhere with zero JS risk.
- **Text controls (`<input>`, `<textarea>`):** Normalizes cross-engine UA input padding/border geometry, opts into `field-sizing: content` (Baseline Newly Available `2026-06-16`) where appropriate, and binds `:user-invalid` / `:user-valid` (Baseline Widely Available `2026-05-02`) to Color's `Invalid` state channel without prematurely flagging untouched fields.
- **Button / Toggle Action (`<button>`):** Normalizes UA button chrome, coarse-pointer target geometry, and explicit Forced-Colors edges for native `<button>`, `[aria-pressed="true"]`, and `[aria-disabled="true"]` directly over Color's algebraic state channels (`Active`, `Disabled`, `Focus`) so toggle states and disabled buttons never rely on `opacity` hacks.
- **Status Banner (`[popover="manual"][role="status"]`):** Styles a non-stealing top-layer notice surface (`.surface-raised`, explicit Forced Colors border, viewport-safe inset) that never steals focus or dismisses active `popover="auto"` menus, distinct from inline Bin B `role="status"` announcements. Strictly excludes timer queues, dismissal stacking, undo lifecycles, or notification stores.

#### Bin B — Plain HTML Chapters in *HTML: The Good Parts*

These intents fail Gate 3 (no residual cross-domain failure remains once plain HTML composes with Color and Layout) and are taught as first-class chapters with DevTools/Interaction rules rather than package abstractions:

- **Destination Navigation:** `<nav><a href aria-current="page">` composed with Layout `Shell` and Color's `Current` channel.
- **Search Landmark:** `<search>` (Baseline Widely Available `2026-04-13`) wrapping a standard `<form method="get">` and named input, routing "build a search box" away from custom comboboxes; paired with an auditor rule flagging `<div role="search">`.
- **Field:** `<label for>` + `aria-describedby` + Layout `Stack`/`PairList` (avoiding wrapper elements that break CSS `subgrid` and `PairList` column alignment).
- **Range:** Light-DOM `<input type="range">` + `<output>` + optional `-`/`+` step buttons with `touch-action: pan-y`.
- **Status Announcements:** Persistent `role="status"` / `<output>` paired with a progressive `ariaNotify()` recipe (Baseline Newly Available `2026-09-14`: Cr 141 / FF 150 / Sf 27). **Axiom 7 caveat:** MDN BCD (`mdn/browser-compat-data#29610`) documents that macOS VoiceOver drops `ariaNotify()` when another accessibility event fires concurrently, and ChromeOS exposes it silently; `role="status"` / `<output>` must remain the reliable floor.
- **List Reorder:** Neighbor-move (`insertBefore` moving the adjacent sibling around the focused item, upgrading to `ParentNode.moveBefore()` where supported — Chromium/Firefox shipped, Safari holdout) paired with `aria-disabled="true"` boundary buttons and polite status feedback.
- **Plain Link, Card, Badge:** Native `<a>`, `<article>`/`<section>`, and `<span>` wearing Color `.surface-*`/`.text-*` and Layout enclosure tokens directly.

#### Bin C — Explicitly Out of Scope

Combobox / Command Palette, ARIA `menu` / `menubar` / `toolbar`, Toast Queue managers, Data Grids, Trees, Date Pickers, Drag-Sort physics, Rich Text editors, Focus-trap / Portal / Z-index utilities, and framework-specific wrapper suites (React/Svelte/Vue component adapters) fail Gate 2 and/or Gate 5 and stay outside `@design-axioms/elements`.

### Cross-Pillar Contracts, Cascade Layering, and Naming

#### Deep Constellation Integration with Bare-Page Fallbacks

`@design-axioms/elements` is designed for deep integration with `@design-axioms/color`, `@design-axioms/layout`, `@design-axioms/interaction`, and `@design-axioms/devtools` first — not as a standalone design system reinventing tokens. Every CSS rule reads Axiomatic custom properties with system-color and sensible length fallbacks (`var(--axm-..., CanvasText)`) so elements remain legible and functional on a bare HTML page without diluting full-constellation behavior.

#### Stage 2 Color Prerequisite: Algebraic Cross-Regime State Channels

Before `@design-axioms/elements` enters Stage 2 implementation, `@design-axioms/color` must ship the algebraic cross-regime state channels specified in [WEB-NATIVE-ARCHITECTURE.md](../WEB-NATIVE-ARCHITECTURE.md) (Axiom 6.1) and tracked as open design challenges in [devtools-diagnostics.md](../canon/devtools-diagnostics.md):

- **Channels owned by Color:** `Focus` (`:focus-visible`), `Arrival` (`:target` / `:target:focus`), `Selection` (`:checked` / `aria-selected`), `Active` (`aria-pressed`), `Current` (`aria-current="page"|"location"`), `Invalid` (`:user-invalid` / `aria-invalid`), `Disabled` (`:disabled` / `[aria-disabled="true"]` → `GrayText`), and `Status` (`role="status"`).
- **Invariants:** Every channel and overlapping compound state — specifically **focused + selected** (`:focus-visible` on a checked `<axm-choice>` option or active `<axm-tabs>` tab) — must remain visually and structurally distinct across light, dark, `prefers-contrast: more`, and real `forced-colors: active` without relying on `opacity` dimming or transparent inactive borders (which Chromium paints as `ButtonText` in Forced Colors).
- `@design-axioms/elements` consumes these solved Color channels directly rather than defining local opacity overrides or ad-hoc color tokens.

#### Global `@layer` Stack Registration

Per [docs/canon/README.md](../canon/README.md), Axiomatic maintains one ordered global cascade stack. This RFC registers **`axm.elements`** immediately above `axm.layout` and below site/reader overrides and preference regimes:

```css
@layer axm.tokens,
       axm.surfaces,
       axm.states,
       axm.utilities,
       axm.layout,
       axm.elements,
       axm.typebook,
       axm.site,
       axm.sim,
       axm.regimes;
```

This guarantees that Color surfaces, state tokens, and Layout flow establish the substrate, `@design-axioms/elements` supplies element-level geometry and structural seams at low predictable specificity via `@scope`, application styles can customize safely in higher layers, and real OS preference regimes (`axm.regimes`) always win.

#### Non-Interference and Anti-Creep Invariants

Every Bin A1 `<axm-*>` custom element obeys four hard structural invariants:

1. **No behavioral config props:** Zero `variant`, `size`, `placement` DSLs, `open` properties, `show()`/`hide()` methods, or synthetic `onOpenChange` callbacks. Native attributes (`popover`, `commandfor`, `checked`, `disabled`), CSS properties (`position-area`, Color `.surface-*`), and native events (`toggle`, `command`, `change`) remain the sole public API.
2. **No native algorithm preemption:** Zero `Escape` keydown listeners on `<dialog>` or `[popover]`, zero blanket focus-restoration overrides on light-dismiss, and zero Shadow DOM or `ElementInternals` proxying where native controls already participate in `<form>`.
3. **Nearest-host ownership:** Validation and enhancement walk only parts belonging to the nearest enclosing `<axm-*>` host, leaving nested hosts untouched.
4. **Paired audit & sunset:** Every entry pairs with at least one `@design-axioms/devtools` / `@design-axioms/interaction` check detecting the legacy attractor it replaces, and every Baseline-track bridge records an explicit deletion trigger per [WEB-NATIVE-ARCHITECTURE.md](../WEB-NATIVE-ARCHITECTURE.md) §4.1 (B4).

#### Package Naming

Bare **`@design-axioms/ui`** is explicitly rejected for three reasons:

1. [RFC 0001](0001-shared-ui-kit.md) already reserves `@design-axioms/ui` for a different artifact (the cross-pillar docs and DevTools inspection UI).
2. `@design-axioms/color-ui` establishes `*-ui` in the organization to mean domain-specific interactive instruments rather than general HTML primitives.
3. Naming the package `ui` triggers the exact agent training-data gravity (`import { Button, Card, Modal } from "@design-axioms/ui"`) that this architecture exists to break.

The provisional working package name is **`@design-axioms/elements`**, reflecting Light-DOM HTML elements and custom-element relation hosts. **`@design-axioms/html`** is retained as the primary runner-up (putting the *HTML: The Good Parts* thesis directly in the package name, though with the trade-off that "html" sounds broader than Bin A1/A2 when Bin B plain HTML chapters and Navigation live outside the package). Both candidates will be tested empirically in the Stage 1→2 fresh-agent pilot.

### Orthogonal Navigation Boundary (`@design-axioms/navigation` Reserve)

#### Live December 29, 2026 Platform Reality and Verified WPT Caveats

Any future Axiomatic navigation contract must honor both the Baseline 2026 inversion toward MPA-first continuity and the verified cross-engine WPT profile observed on Chrome 159 / Firefox 162 / Safari 27.3:

| Capability | Baseline Status | Live WPT (Cr / FF / Sf) | Key Interop / AT Caveat |
| :--- | :--- | :--- | :--- |
| **Cross-Doc `@view-transition` + `<link rel="expect">`** | Newly (`2026-12-08`) | VT: 100 / 97 / 88%; `expect`: 100 / 100 / 100% | Pair with `:active-view-transition-type()` (`2026-01-13`) and `hasUAVisualTransition` to prevent double-animation on Safari/iOS swipe-back. |
| **Speculation Rules** | 2 engines (FF holdout) | Cr 75–93% / Sf 27% / FF 0.2% | Pure progressive `<script type="speculationrules">`; Firefox ignores it safely. |
| **Navigation API core + `navigation.activation`** | Newly (`2026-01-13`) | Core: 95.9 / 95.7 / 90.5% | **Safari 27.3 `scroll()`** can overwrite user scroll during async transitions; **Firefox 162** fails to clear `:target` on `scroll: "manual"` (colliding with Axiomatic's `:target` arrival ring); `focusReset: 'after-transition'` does not guarantee SR route announcements; **`sourceElement` fails 0/3 in Shadow DOM**. |
| **`URLPattern`** | Newly (`2025-09-15`) | 100 / 100 / 95% | Native route matching with named groups. |
| **Deferred commit (`precommitHandler`)** | Newly (`2026-12-14`) | 47/50 / 47/53 / 47/54 | Safari 27.3 fails rapid back-and-forth; `NavigateEvent.defer()` remains 0/3. |
| **`aria-current="page"` sync** | Platform gap | `:navigation-source` Cr 156 only | Neither MPA nor SPA syncs persistent `<nav>` links yet; CSS Navigation L1 (`@route` / `:link-to()`) is an early draft. |

#### Two-Step Plan

1. **Now (with this RFC):** Document MPA-first continuity and Navigation API interception patterns in *HTML: The Good Parts*; expand `@design-axioms/interaction` and `@design-axioms/devtools` checks (building on `interaction.hash-target-visible` to flag modifier-breaking `preventDefault()` on same-origin anchors — a real bug observed in `exo3/ui`'s workspace switcher — alongside `aria-current` and reduced-motion view-transition checks); assign Layout `Shell` ownership of `view-transition-name` and `scroll-padding-block-start`, and Color ownership of `Current` and `Arrival`.
2. **Later (evidence-gated):** Reserve **`@design-axioms/navigation`** as a separate, domain-blind package boundary, published only if a Stage 3 consumer extraction trial across `typebook`'s `code-callout-navigation.ts`, `locald-dashboard`'s checkout destination, and `exo3/ui`'s `?preview_rfc=` links demonstrates that one shared opt-in removes duplicated interception code while cleanly coexisting with SvelteKit and plain MPA links.

## Drawbacks

- **Explicit SSR ID binding in Light DOM:** Because Model A rejects Shadow DOM, authors must bind an instance ID once in SSR or templates (`$props.id()` or `popoverParts(id)`) when repeating `<axm-popover>`, `<axm-hint>`, or `<axm-tabs>`. That is marginally more explicit than Shadow DOM encapsulation, though it buys genuine pre-upgrade functionality and seamless Color/Layout cascade.
- **Ongoing discipline against custom-element creep:** Shipping even two to four `<axm-*>` custom elements creates a visible surface that future contributors or coding agents may try to expand with `variant` props, synthetic `change` events, or symmetry wrappers like `<axm-button>`. Holding the line requires active enforcement of the 5-gate rubric and CI erasure checks.
- **Cross-pillar Stage 2 prerequisites:** `@design-axioms/elements` cannot settle cleanly until `@design-axioms/color` ships its algebraic cross-regime state utilities (`Focus`, `Selection`, `Active`, `Current`, `Invalid`, `Disabled`) and `@design-axioms/layout` confirms its direct-child and `More` panel contract for `<axm-*>` hosts.
- **Editorial upkeep for a self-contained book:** Maintaining *HTML: The Good Parts* as a self-contained reference alongside fast-moving Baseline 2026–2027 web specs requires keeping recipes generated from or tested against live fixtures so documentation never drifts into a second stale `PATTERNS.md`.

## Rationale and Alternatives

### Alternative 1: Pure CSS + Lint Rules With Zero Custom Elements (The "Pure Dialect" Approach)

The strongest alternative is shipping no custom elements at all: publish `@layer axm.elements` CSS contracts paired with DevTools/Interaction rules and a documented catalog, keeping every native attribute visible in author HTML. This maximizes erasability (removing the import leaves 100% raw HTML) and eliminates any risk of custom-element API creep.

We reject the strict zero-CE constraint because multi-element interactive relations genuinely lack a native HTML boundary. Without `<axm-popover>`, there is no single Light-DOM node that Layout containers (especially `More` overflow panels) can group and move atomically without splitting trigger from surface, no shared `@scope` host boundary tying trigger and panel together, and no defensive `anchor-scope: all` boundary when named anchors are needed. Without `<axm-hint>` or `<axm-tabs>`, Baseline-track and de-facto bridges (such as manual-activation roving focus toward `focusgroup`) have nowhere domain-blind to live and would either force every app to copy-paste 40 lines of JS or be excluded indefinitely. Model A preserves the pure-dialect virtues (zero Shadow DOM, native elements and events, CSS-only leaves for Bin A2) while admitting Light-DOM `<axm-*>` hosts strictly where Gate 4 proves HTML lacks a host.

### Alternative 2: A Shadow-DOM Web Component Kit Betting on `ShadowRoot.referenceTarget`

A Shoelace- or Lit-style Shadow-DOM component kit would give every component automatic ID scoping, hard style isolation, and familiar slotted APIs, relying on `ShadowRoot.referenceTarget` (WHATWG Stage 3, Chrome 152, Mozilla positive, WebKit behind flags) to repair cross-root ARIA and invoker bindings over time.

We reject Shadow DOM because `referenceTarget` only solves one of four structural breaks. Shadow boundaries still block `@design-axioms/color`'s `.surface-*` inheritance and global `@layer` cascade (forcing per-component token re-bridging or `CSSStyleSheet` adoption that [RFC 0001](0001-shared-ui-kit.md) already ripped out of `Token.vue`), isolate native `<input>` elements from ancestor `<form>` elements unless re-implemented via `ElementInternals`, complicate zero-JS SSR across frameworks without Declarative Shadow DOM boilerplate, and break `NavigateEvent.sourceElement` across 0/3 engines on WPT.

### Alternative 3: Expanding `@design-axioms/interaction` or `@design-axioms/ui` Instead of Adding a Package

Folding these CSS contracts and Light-DOM hosts into `@design-axioms/interaction` would avoid adding a new package, while placing them in `@design-axioms/ui` would reuse a short, familiar name.

Both choices undermine clear boundaries. `@design-axioms/interaction`'s identity under [Principle 6](../MANIFESTO.md#6-not-every-pillar-should-be-a-javascript-library) is a zero-client-runtime devDependency auditor; adding runtime custom elements and stylesheets turns it into a runtime dependency for every app. Meanwhile, `@design-axioms/ui` collides with [RFC 0001](0001-shared-ui-kit.md)'s reserved name for docs/devtools UI, clashes with `@design-axioms/color-ui`, and activates the exact component-toolkit mental model we are replacing.

### Alternative 4: Bundling Navigation Into `@design-axioms/elements`

Keeping destination navigation, fragment arrival, and Navigation API helpers in the same package as `<axm-tabs>` and `<axm-popover>` would let authors install one package for both local UI and page transitions.

We reject bundling because element relations and window-level navigation have incompatible lifecycles and adoption constraints. Any SvelteKit, Astro, or server-rendered framework application should be able to adopt `<axm-popover>` and `@layer axm.elements` with zero router overlap or bundle weight. Keeping navigation orthogonal — catalog + DevTools rules today, optional `@design-axioms/navigation` if an extraction trial proves its worth — respects both worlds.

### Doing Nothing

Leaving the constellation with prose recipes in `PATTERNS.md` and ad-hoc CSS across repositories is already proven insufficient: four segmented-radio stylesheets, three disabled opacities, three anchor dialects, and sixty-line manual popover scripts inside our own dogfooding apps demonstrate that good prose without executable contracts decays rapidly under both human maintenance and agent generation.

## Prior Art

- ***JavaScript: The Good Parts* + JSLint (Douglas Crockford):** Defined a clean, composable subset of a messy web language and enforced it with an automated checker rather than compiling a parallel runtime on top of it — the direct inspiration for pairing *HTML: The Good Parts* with `@design-axioms/devtools` and `@design-axioms/interaction`.
- **Open UI & WHATWG HTML Popover / Invoker Commands Explainers:** Established the semantic split between modal `<dialog>`, non-modal `<dialog popover="auto">`, ordinary `[popover="auto"]` action lists, and `popover="hint"`, together with declarative `command`/`commandfor` invocation and conditional focus restoration.
- **WAI-ARIA Authoring Practices Guide (Manual-Activation Tabs):** Defines the empirically de-facto keyboard contract (Arrow exploration, `Enter`/`Space` activation) that `<axm-tabs>` bridges while `focusgroup` matures.
- **Axiomatic's own Light-DOM precedents:** `<axiomatic-layout>` and `<axiomatic-scroll>` in `@design-axioms/layout` (validating Light-DOM boundaries and sunsettable holdout bridges under [WEB-NATIVE-ARCHITECTURE.md](../WEB-NATIVE-ARCHITECTURE.md) §4.1) and `@design-axioms/color-ui` ([RFC 0001](0001-shared-ui-kit.md), Light-DOM static kits inside `@layer` with zero Shadow DOM).

## Unresolved Questions

### Before Stage 2 (Empirical Pilot & Design Steering)

1. **Fresh-agent empirical build eval on Popover and Choice:** Before freezing the package name and initial API, run a lightweight blind evaluation where fresh coding agents build the dashboard service-row scenario (Popover + Choice) under controlled prompts to measure:
   - **Naming gravity:** Does `@design-axioms/elements` or `@design-axioms/html` produce cleaner web-native markup with less widget-toolkit drift?
   - **SSR ID-wiring ergonomics:** Is a tiny helper (`popoverParts(id)`) clearer and less error-prone across frameworks and plain HTML than documenting plain template bindings (`$props.id()` / manual matching IDs)?
   - **Choice host boundary:** Does `<axm-choice>` as a zero-event Light-DOM custom element meaningfully prevent failures compared to a pure `<fieldset>` CSS contract in Bin A2, or does the deletion test collapse Choice into Bin A2?
2. **Pre-Dec-2026 Safari 27.3 `closedby` tail policy:** `<dialog closedby>` reached Baseline on December 14, 2026 (Safari 27.3). Decide whether near-term consumer browser matrices warrant a tiny sunsettable `closedby` tail bridge, or whether native `<dialog>` without a JS bridge is sufficient from day one.

### During Stage 2 (Implementation & Prerequisite Integration)

1. **`@design-axioms/color` algebraic state utility API:** Finalize exact class/token contracts for `Selection`, `Active`, `Current`, `Invalid`, `Disabled`, and compound focus states (`Focus + Selection`, `Focus + Active`) across light, dark, `prefers-contrast: more`, and real `forced-colors: active`.
2. **`@design-axioms/layout` host contract for `<axm-*>`:** Specify how `<axm-*>` Light-DOM relation hosts interact with `Cluster`, `Switcher`, `Stack`, `data-axm-atom`, and `More` panel moves (for example, `display: contents` vs. explicit member-box semantics so Layout never breaks anchor containment or direct-child selectors).
3. **Consumer qualification trials for `<axm-tabs>` and `<axm-hint>`:** Validate `<axm-tabs>` against `daily` Browser Studio and `cut-studio`'s inspector, and validate `<axm-hint>` against both standalone help triggers and `exo3/ui`'s `RichProse.svelte` linked references (verifying link navigation, pointer hover onto hint, focus preservation, and touch/gaze behavior without assuming `interestfor` reaches Baseline).
4. **Agent-consumable catalog and skill packaging:** Determine how the *HTML: The Good Parts* machine-readable catalog, canonical snippets, and agent skill ship alongside the CSS and JS package exports so prose recipes (`PATTERNS.md`) are generated from or verified against the same single source of truth.

### In Stage 3 (Real-Use Observation)

1. **`@design-axioms/navigation` consumer extraction trial:** Extract and test real-link navigation across `typebook`'s `code-callout-navigation.ts`, `locald-dashboard`'s checkout destination, and `exo3/ui`'s `?preview_rfc=` links (checking reloads, modifier clicks, Back/Forward, fragment arrival, Safari `scroll()`, Firefox `:target`, and rapid A→B→C abort races) to decide whether `@design-axioms/navigation` earns publication or remains a catalog recipe.
2. **Measuring training-data gravity decay:** Re-run the fresh-agent baseline eval periodically as foundation models train on Baseline 2026–2027 codebases, using gravity decay to shrink or retire entries whose multi-domain traps disappear in practice.
3. **Sunsetting Baseline-track bridges:** Verify end-to-end cross-engine behavioral probes as `focusgroup`, `appearance: base-select`, and `ParentNode.moveBefore()` reach Baseline so each bridge deletes cleanly without changing author markup.

## Future Possibilities

- **Publishing `@design-axioms/navigation`:** If the Stage 3 extraction trial proves cross-app value without fighting framework routers, ship `@design-axioms/navigation` as a separate, domain-blind package covering MPA/SPA View Transition continuity, Light-DOM `aria-current` synchronization, Layout `Shell` handoff, and thin Navigation API + `URLPattern` interop guards — sunsetting `aria-current` syncing once CSS Navigation Level 1 (`:navigation-source` / `@route` / `:link-to()`) reaches Baseline.
- **Single-source *HTML: The Good Parts* generation:** Generate `PATTERNS.md`, `axioms.design` interactive chapters, and agent skills directly from tested `@design-axioms/elements` fixtures so documentation, CSS, and DevTools rules can never drift apart again.
- **Cross-pillar DevTools autofix guidance:** Have `@design-axioms/devtools` emit direct links to the exact *HTML: The Good Parts* chapter and `@design-axioms/elements` contract whenever it catches a 2018 attractor (manual `Escape` on popovers, `opacity` dimming, `<div role="search">`, or modifier-breaking anchor `preventDefault()`).

