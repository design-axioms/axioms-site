# Axiomatic Web-Native Architecture

**Status:** Working cross-pillar baseline (updated Dec 2026 with Baseline 2026 platform inventory, Model A Light-DOM composition, and Baseline-track convergence doctrine; see [RFC 0004](rfcs/0004-web-native-elements.md))  
**Date:** December 29, 2026  
**Scope:** Unified philosophy, platform ownership boundaries, and code gate across [`@design-axioms/color`](https://github.com/design-axioms/axiomatic-color), [`@design-axioms/layout`](https://github.com/design-axioms/axiomatic-layout), [`@design-axioms/interaction`](https://github.com/design-axioms/axiomatic-interaction), and [`axioms.design`](https://github.com/design-axioms/axioms-site).  
**Manifesto:** [Axiomatic: Building on the Web's Portable Semantics](MANIFESTO.md)  
**Peer pillar baselines:** [Color Architecture](https://github.com/design-axioms/axiomatic-color/blob/main/docs/architecture.md), [Layout CSS-First Axioms](https://github.com/design-axioms/axiomatic-layout/blob/main/research/CSS-FIRST-AXIOMS.md).

---

## 1. Thesis: What "Web-Native" Means

Modern UI engineering routinely constructs a shadow platform in JavaScript: hand-picked color pairs instead of contrast-solved CSS tokens, viewport breakpoints instead of intrinsic sizing, `<div onclick>` widgets instead of form controls, custom `Escape` handlers instead of top-layer close requests, and parallel accessibility trees instead of the browser's own mappings. Every piece of that shadow platform then has to be re-debugged across screen readers, touch devices, game consoles, IMEs, forced-colors themes, and browser engines.

Axiomatic takes the inverse bet: **authors declare relationships and user intent using the web platform's own primitives, so browsers, operating systems, and assistive technologies own the projection to every surface, viewport, and input modality.**

"Web-native" is not a slogan against JavaScript, nor does it pretend the platform has no gaps. It is a **division of labor** with a strict burden of proof:

- **Color** solves perceptual contrast up front and emits CSS (`oklch()`, `light-dark()`, `@property`, `@layer`, `@media (prefers-contrast)`, `@media (forced-colors: active)`). Consumption requires zero runtime JS outside explicitly scoped exceptions (such as nested inverted-polarity `color-scheme` flipping).
- **Layout** lets CSS own placement, sizing, flow, and relational attachment spacing (`Stack`, `Shelf`, `Switcher`, `PairList`, `Grid`, `Cluster`), confining runtime TypeScript to the narrow intrinsic coordination CSS cannot express atomically today (`Switcher` all-row/all-column switching, `More` overflow admission and focus protection), plus Baseline-holdout bridges admitted under §4.1 (today, one: keyboard-focusable scrollers).
- **Interaction** is **documented web-native HTML/CSS patterns + a read-only devDependency verification harness** (`audit(page, opts)`), not a parallel UI widget runtime. Authors write standard HTML controls and top-layer surfaces directly; small copyable recipes fill genuine Baseline gaps until platform primitives replace the requirement.

The symmetry across the three pillars is **one of complementary artifact roles, not three identical runtime libraries**: Color generates CSS; Layout coordinates CSS with a minimal intrinsic runtime; Interaction documents web-native patterns and verifies rendered pages.

### Conceptual Vocabulary Worth Keeping vs. Pruning
- **Keep:** Color's **Surface**, **Atmosphere** (the inheritable `(hue, chroma)` axis orthogonal to lightness — dropping redundant `Voice`/`Mood` synonyms), **Text grade**, and **Border tier**; Layout's **Stack**, **Shelf**, **Switcher**, **PairList**, **Grid**, **Cluster**, **More**, and relational **attachment** (`tight` / `related` / `distinct` / `section`); Interaction's **7 teaching verbs** (`Navigate`, `Invoke`, `Toggle`, `Choose`, `Adjust`, `Reorder`, `Edit`) as design-review vocabulary mapping each intent to its native HTML element, plus HTML's own **CloseRequest**.
- **Drop:** Internal session numbering (`I1`–`I10`, `Q1`–`Q7`) in favor of descriptive `axe`-style audit rule IDs (`no-nested-interactive`, `target-size-minimum`, `native-close-request`, etc.), plus leftover DSL nouns (`ReturnPolicy`, `StatusChannel`, `ColorSeamContract`, `"kernel"`, `"inverse auditor"`).

---

## 2. Four Interacting Responsibility & Evidence Domains

Web-native behavior emerges from four interacting domains. **Each domain supports the next; evidence in one domain never establishes behavior in another.**

| Domain | Owned By | Baseline Mechanisms | Specified / Non-Baseline Enhancements | Axiomatic's Role |
| :--- | :--- | :--- | :--- | :--- |
| **1. HTML Semantics, Events & Built-in Algorithms** | Browser (WHATWG HTML, DOM, Pointer/UI Events) | Native activation (`click`), form controls (`<input type="radio">`, `<input type="range">`, `<input type="number">`, `<select>`), `<search>`, `<dialog closedby>`, `popover="auto"\|"manual"\|"hint"`, `command`/`commandfor`, `popovertarget`, `ToggleEvent.source`, `CloseWatcher`, `Navigation API` (`window.navigation`, `URLPattern`, `navigation.activation`, deferred `precommitHandler`), `autofocus`, `inert`, `:target`, IME composition (`isComposing`) | `ParentNode.moveBefore()` (Chromium/Firefox; Safari holdout), `hidden="until-found"` (Chromium/Firefox; Safari holdout), Speculation Rules (Chromium/Safari; Firefox holdout), `focusgroup` (Chromium-only), `interestfor` (Chromium-only; WebKit opposed), `<input type="checkbox" switch>` (Safari-only) | Author directly in HTML. Use native defaults; any cancellation or override must name the default action changed, the user requirement, and the modalities remaining native. |
| **2. CSS Geometry, Appearance & Preferences** | Browser (CSSWG specs) | `oklch()`, `light-dark()`, system colors under `@media (forced-colors: active)`, `@media (prefers-contrast: more)`, `@layer`, `@scope` (including donut lower bounds), flex/grid intrinsic sizing, `gap`, Anchor Positioning (implicit anchors, `position-area`, `position-try-fallbacks`), `@starting-style`, `:popover-open`, `:open` (`<dialog>`, `<details>`, picker controls), `::details-content`, `field-sizing: content`, `:user-valid`/`:user-invalid`, Same-Doc & Cross-Doc `@view-transition` + `<link rel="expect">`, `:focus-visible`, `:target`, `(any-pointer: coarse)`, `scroll-margin` | `appearance: base-select` (Chromium/Safari; Firefox holdout), `overlay: auto` (Chromium-only — breaks top-layer exit transitions elsewhere), `interpolate-size` (Chromium-only), `reading-flow` (Chromium-only), `SelectedItem` / `SelectedItemText` (use `Highlight`/`HighlightText` baseline + enhancement) | Solve contrast into layered CSS tokens/classes (Color) and primitive layout rules (Layout). Maintain explicit cascade ownership across generated, adopted, and site stylesheets using `@layer` and Light-DOM `@scope`. |
| **3. Accessibility API Mapping** | Browser (HTML-AAM, Core-AAM, AccName) | Mapping DOM + ARIA + CSS visibility into Apple AX, Windows UIA/IA2, Linux AT-SPI2, Android `AccessibilityNodeInfo`, iOS `UIAccessibility`; `ariaNotify()` (with `role="status"` / `<output>` retained as floor due to macOS VoiceOver concurrency drops) | `aria-actions` (Chromium-only), cross-root `ShadowRoot.referenceTarget` (WHATWG Stage 3; Chromium 152, Mozilla positive, WebKit behind flags — still does not pierce Color `.surface-*`/`@layer` cascade or `<form>` isolation) | Supply accurate native elements and minimal gap-filling ARIA in Light DOM. Query engines where possible; label any in-page heuristic explicitly as a **model**, never as the browser's accessibility tree. |
| **4. Assistive Tech & Device Projection** | OS & AT vendors | VoiceOver (macOS/iOS), NVDA, JAWS, TalkBack, iOS Switch Control, Voice Control, Xbox Edge D-pad/`B`, mobile/desktop CJK IMEs, visionOS gaze/pinch | Hardware-specific gestures & spatial heuristics | **Out of scope to emulate in JS.** Qualify empirically via desktop/emulator AT CI (Guidepup NVDA/VoiceOver, Android Emulator `KEYCODE_BACK`) and targeted physical checks; track untested cells honestly as `[Unverified / Gap]`. |

---

## 3. Seven Cross-Pillar Web-Native Axioms

### Axiom 1 — Prefer intrinsic relationships and semantic configuration
Authors declare *what* something means — surface contrast context and border obligation (Color), grouping and arrangement contract (Layout), user verb and control state (Interaction) — rather than fixed hex palettes, arbitrary breakpoints, or mouse-only event listeners. Use viewport, input-capability (`any-pointer`), and preference (`prefers-contrast`, `forced-colors`, `prefers-reduced-motion`) queries when those conditions are the actual requirement — never to hide or gate action discoverability behind `:hover`.

### Axiom 2 — Use native defaults; never silently preempt built-in algorithms
When the platform already specifies an algorithm, Axiomatic defaults to it directly. Any deliberate cancellation or interception (such as `Shell` translating a command into docked collapse, or a relative-delta edge drag on a range input) must explicitly document which default action is changed, why the user requirement demands it, and which modalities remain native.
- **No Axiomatic code listens for `Escape` on a native surface (`<dialog>`, `[popover="auto"]`). Full stop.**
- **Preserve native conditional popover focus restoration.** HTML's hide-popover algorithm restores the saved previously focused element only when requested (Escape, `hidePopover()`, or invoker), only when focus is still inside the popover at hide time, and only when a previously focused element was recorded at show time; pointer light-dismiss and opening another auto popover intentionally suppress restoration. Application continuation may choose a destination when a *specific application operation* removes the active task or control (e.g., `More` widening hiding its trigger); a generic `toggle -> closed` listener must **not** infer that obligation from `document.activeElement === document.body`.
- **Honor real forced-colors and contrast regimes.** `@media (forced-colors: active)` and `@media (prefers-contrast: more)` are the real mechanisms; `.hc-simulate` / `.fc-simulate` are preview aids only, must live below real preference regimes in `@layer` order, and must never rely on non-standard `:host-context()` inside shared selector lists.

### Axiom 3 — Preserve element identity, and document continuity honestly
Presentation shifts (light/dark, container width, overflow admission, list reordering) should keep the same DOM element rather than tearing down subtrees (`replaceChildren()`) under focus.
- Same-node identity does **not** by itself guarantee uninterrupted focus, browsing contexts, CSS animations, or custom-element lifecycle:
  - **Atomic moves (`ParentNode.moveBefore()`)** preserve focus, open popovers, animations, and iframes within the same shadow-including root, while still running moving steps and changing inherited ancestry/inertness.
  - **Remove-and-insert fallbacks (`insertBefore()`)** detach and reinsert the moved node; **for button-driven reordering, move the neighbour (`list.insertBefore(prev, item.nextSibling)` / `list.insertBefore(next, item)`) so the focused item is never detached in any browser.**
- `More` uses **panel mode** (moving real member elements between the row and its popover) as its contract; host-owned duplicate pickers break element continuity and stay out of the public surface unless a concrete consumer requires them.

### Axiom 4 — Choose elements for semantics, then pick lifecycle and gap-filling ARIA deliberately
Following HTML-first authoring and the Popover explainer:
- **Prefer native form controls:**
  - `<input type="radio">` inside `<fieldset><legend>` (with `min-inline-size: 0` so Switchers can shrink, full-size `appearance: none; position: absolute; inset: 0;` hit targets for iOS VoiceOver touch exploration, and `Highlight`/`HighlightText` under Forced Colors) for mutually exclusive live preferences.
  - Light-DOM `<input type="range">` + `<label for>` styled with CSS (`.axm-color-slider` driven by `--hue`/`--chroma`) for 1D continuous controls; reserve Web Components for controls HTML genuinely lacks (such as a 2D gamut picker).
  - `<ol role="list">` for styled ordered lists (preserving WebKit list semantics under `list-style: none`).
- **Choose dialog vs. popover by semantics and focus behavior, never by visual shape:**
  - **Modal `<dialog>`** (`.showModal()` or `command="show-modal" commandfor`, `<form method="dialog">`): blocking tasks or unsaved text drafts (like `Notes` over a `<textarea>`) where light-dismiss would risk data loss.
  - **`<dialog popover="auto" aria-labelledby="...">`**: self-contained non-modal floating tasks (like `Theme & contrast`) where focus should enter via dialog focusing steps — always set an explicit `autofocus` target (otherwise dialog focusing steps may focus an unintended first control such as `Reset`), and remember `<dialog popover>` does **not** set `dialog.open` or work with `<form method="dialog">`.
  - **Ordinary `[popover="auto"]` container (no `role="region"`, no `role="menu"` unless full menu keyboard semantics exist)**: compact action/overflow disclosures (`More` panel with a `<ul>` inside, placed DOM-adjacent to its trigger). HTML-AAM already gives generic popovers a minimum role of `group`, and DOM adjacency avoids relying on `aria-details` fallback cues.
- **Narrow `aria-disabled="true"` strictly to controls that become unavailable *as a result of their own activation while focused*** (reorder boundary buttons, `Reset`, steppers). Core-AAM maps `aria-disabled` and `disabled` to the same platform disabled state; keep ordinary unavailable controls out of the Tab order with native `disabled`. Every `aria-disabled="true"` control requires: (1) an activation guard on every input route, (2) explicit `@media (forced-colors: active)` `GrayText` styling, and (3) non-silent feedback when activated while unavailable (e.g., `"Already first"`).
- **Live regions:** A state attribute on the focused control (`aria-pressed`, `:checked`, slider value) *is* the announcement. Reserve `role="status"` / `<output>` strictly for outcomes that are *not* the state of the control just operated, updated once on commit (never on every slider `input` tick).

### Axiom 5 — Separate author-scripted exploration from commitment
Author script must never mutate domain state or trigger a change of context on `focus` (especially inside overlays, menus, and list pickers). Native select-on-arrow controls (`<input type="radio">`) are exempt by element type, subject to **WCAG 3.2.2 (On Input)**: their `change` handler must cause no change of context, no navigation, no focus jump, and no irreversible write.

### Axiom 6 — Own the cross-pillar seams explicitly
1. **Color ↔ Interaction (Attention channels, Forced Colors, and Controls):**
   - Keep **Focus** (`:focus-visible`), **Arrival** (`:target` / `:target:focus`), **Selection** (`:checked` / `aria-selected`), **Active** (`aria-pressed`), **Current** (`aria-current="page"|"location"`), **Invalid** (`:user-invalid` / `aria-invalid`), **Disabled** (`:disabled` / `[aria-disabled="true"]` → `GrayText`), and **Status** (`role="status"`) visually and structurally distinct across light, dark, high-contrast, and real `forced-colors: active` modes — including overlapping combinations such as a focused selected control. `@design-axioms/color` owns these algebraic cross-regime state utilities so higher-layer contracts consume solved state tokens rather than hand-rolling `opacity` dimming or ad-hoc borders.
   - Required surface distinction under real Forced Colors cannot rely solely on `box-shadow` (which UA Forced Colors strips); emit a real `1px` border under `@media (forced-colors: active)` on `needsDistinction` surfaces, and use valid system-color pairs (`MarkText` on `Mark` behind `@supports (color: Mark)`, never `Mark` on `Canvas`).
   - Keep state and simulation selectors at uniform single-class specificity (`:where(...)`) and emit simulations before real `@media (prefers-contrast: more)` / `@media (forced-colors: active)` blocks so OS preferences always win (with opt-in ordered `@layer` sub-layers for layered apps, staying unlayered by default so unlayered host resets cannot override `.surface-*`), and remove baked-in `transition: background` so contrast holds across mode switches and respects `prefers-reduced-motion`.
   - Color controls (hue/chroma sliders) compose directly with light-DOM `<input type="range">` + `<label for>`.
2. **Layout ↔ Interaction (`More`, containment, and target ergonomics):**
   - `More` owns row validity (focus retention, pressed-control freeze, continuation when `More` disappears, valid child tags inside `<ul>`/`<ol>`). Closed measurement-panel isolation (`inert` timing against native popover focus restoration) must be explicitly qualified across engines rather than assumed.
   - Set `scroll-margin-block-start` on fragment targets and scrollable controls whenever sticky chrome exists (WCAG 2.4.11 Focus Not Obscured).
   - Separate normative **WCAG 2.5.8 AA** (`24×24 CSS px` + spacing exception, without falsely exempting nav `<li><a>` lists) from **WCAG 2.5.5 AAA** (`44px`), **`(any-pointer: coarse)`** progressive touch comfort, **visionOS HIG** (`60pt`), and Axiomatic house rules (zero sibling hit-box overlap).
3. **Light-DOM Composition as a Project-Wide Assumption (Model A):**
   - When Axiomatic introduces a higher-layer relation host (`<axm-*>` custom element, see [RFC 0004](rfcs/0004-web-native-elements.md)), that host lives strictly in **Light DOM** with zero Shadow DOM, isolating its styles through `@layer` and Baseline `@scope` (with donut lower bounds) rather than shadow encapsulation, while single leaf controls remain styled native HTML.
   - Keeping interactive relations in Light DOM is a constellation-wide contract honored by every pillar: `Color` `.surface-*` and `@layer` cascade flow straight through, `Layout` treats `<axm-*>` relation hosts cleanly as single members or transparent wrappers without breaking `data-axm-atom` or `More` panel moves, and native cross-element bindings (`commandfor`, `<label for>`, `aria-describedby`, `<form>` participation, and `NavigateEvent.sourceElement`) stay intact across all three engines without waiting on `ShadowRoot.referenceTarget`. (Shadow DOM remains reserved strictly for epistemically isolated host-injected tools like `<axm-devtools>`.)

### Axiom 7 — Epistemic honesty in tooling, proofs, and docs ("noisy no")
Every diagnostic, doc claim, and test verdict must distinguish four categories and report only what was actually observed:
1. *Normative web-standard violation* (WHATWG HTML, WAI-ARIA, WCAG 2.2),
2. *Axiomatic policy / house rule* (e.g., zero sibling border-box overlap, `:target:focus` arrival ring),
3. *Model / heuristic* (e.g., light-DOM outline, spatial-nav or Switch-scan estimates),
4. *Observed runtime / AT evidence* vs. `NOT-PROBED` / `[Unverified / Gap]`.

| Evidence Source | What It Actually Proves | What It Does NOT Prove |
| :--- | :--- | :--- |
| **Static DOM / CSS snapshot** | Structural HTML/ARIA attributes, light-DOM geometry at one viewport/pointer mode | Focus return, dismissal, cascade across shadow/adopted sheets, AT speech |
| **`MutationObserver` records** | DOM tree/attribute mutations during observation | Absence of focus, selection, event-cancellation, or DOM-property interference |
| **WebDriver Computed Role / Label** | Engine-computed role and accessible name (Chromium, Firefox, WebKit) | Dynamic states (`aria-expanded`, `aria-pressed`), relations, or full tree |
| **Chromium CDP `getFullAXTree`** | Chromium's internal AX tree (roles, states, names) | Safari/Firefox mappings, platform API exposure, or real screen-reader speech |
| **Playwright `ariaSnapshot` / `getByRole`** | Playwright's in-page JS ARIA model (same category as our auditor) | Real browser AAM exposure or AT behavior |
| **Desktop / Emulator AT CI** *(Guidepup NVDA/VO, Android `KEYCODE_BACK`)* | Real NVDA/VoiceOver utterances on real browsers; real Android OS Back into Chrome | iOS VoiceOver Z-scrub / Switch Control, predictive Back cancel, Xbox Edge, Vision Pro |

---

## 4. Gate: Before Adding Runtime JS, ARIA, or an Auditor Rule

Parallel to Layout's runtime gate, any new shim, custom element, custom ARIA pattern, or auditor rule must answer seven questions before merging. Runtime code that reproduces native platform behavior must also pass §4.1.

- **Q0 — Consumer:** Who needs this besides our own demo page?
- **Q1 — Behavior preserved:** What concrete user experience across modalities fails without it?
- **Q2 — Platform gap:** Why can Baseline HTML/CSS not express it natively today? *(Name the exact missing feature, supported versions, and required behavior — not "for a uniform wrapper".)*
- **Q3 — Non-interference:** Which built-in browser algorithm runs alongside it, and how do we ensure we do not preempt, duplicate, or break the native path?
- **Q4 — Sunset condition:** Which platform capability *and verified contract replacement* (not mere API availability) allows deleting this code?
- **Q5 — Verification boundary:** What can automated browser checks prove, what can automated desktop/emulator AT CI prove, and what stays an explicit manual hardware check?
- **Q6 — No-JS / pattern threshold:** What does the user get before upgrade or without JS, and what would an author write if we shipped nothing? If the pattern is under ~20 lines of plain HTML/CSS/DOM, **ship it as a documented recipe, not a runtime library.**

### 4.1 Baseline-Track and De-Facto Web-Native Convergence Bridges

Runtime code that invents a proprietary widget state machine, parallel accessibility model, or application-meaning policy is a shadow-platform widget runtime and is rejected. Bridging browser gaps or consolidating related shipping capabilities into one clean abstraction is admissible when it satisfies all four conditions below in addition to Q0–Q6. Each condition is falsifiable, and failing one rejects the code.

| Condition | Contract | Rejected if |
| :--- | :--- | :--- |
| **B1 — Web-Native Convergence** | The target behavior is either: (a) **Baseline** with an engine-tail or interop caveat, (b) **on the Baseline track** (actively specified or shipping in ≥1 engine, where finalizing the standard refines existing shipping implementations), or (c) **empirically de facto web-native** (a stable capability or collection of similar shipping features that practically represents a portable web contract, analogous to how `XMLHttpRequest` or `Object.defineProperty` consolidated shipping reality before formal standardization) — **if and only if** the bridge or consolidation makes composition *cleaner* than authoring the raw variance directly. | We are inventing proprietary widget behavior or app-state policy; no standards track or empirically converged cross-AT contract exists; or the workaround complicates composition (shadow props, synthetic events, extra wrapper APIs) instead of simplifying it. |
| **B2 — Domain-blind** | The trigger is a pure predicate over DOM state, structure, and geometry, matching the converged contract. | It takes behavioral configuration (`variant`, `size`, `placement` DSLs), exposes a widget API or custom events, holds app state, or performs any app-meaning continuation (fetching, dirty-state decisions, arbitrary focus jumps). |
| **B3 — Composable** | Runs in Light DOM without UA sniffing. Native elements remain directly addressable for forms, IDREFs, Color `.surface-*` inheritance, and Layout grouping. Authored attributes and native algorithms always win. | It requires Shadow DOM, overwrites authored attributes, intercepts native close/activation algorithms, duplicates native state (`open`/`checked`) in JS properties, or breaks surrounding HTML/CSS composition. |
| **B4 — Sunsettable** | The bridge is an isolated module whose deletion trigger is the target feature reaching Baseline (or the cited engine bug closing) plus passing behavioral checks across all three engines. | Deleting the bridge breaks the public markup, native events, or CSS contract authors wrote. |

**Admitted today: keyboard-focusable scrollers** (`<axiomatic-scroll>`, `Shelf`, `registerScrollable(el)`).

- **B1:** Chromium (`KeyboardFocusableScrollers`) and Firefox make an overflowing scroll container with no focusable descendant sequentially focusable. WebKit does not: [#190870](https://bugs.webkit.org/show_bug.cgi?id=190870), [#277290](https://bugs.webkit.org/show_bug.cgi?id=277290).
- **B2:** `overflowing && !hasSequentialFocusableDescendant`, evaluated on the scrollable axis only. `registerScrollable(el)` takes no behavioral options.
- **B3:** Sets `tabindex="0"` while the predicate holds and removes only its own attribute otherwise. If the predicate stops holding while the scroller itself has focus, the bridge holds its own attribute at `-1` until focus leaves, so the user keeps their place (Axiom 3). An authored `tabindex` (including the `-1` opt-out) is never touched, and no `role` or `aria-label` is added. Static `tabindex="0"` is not a bridge: it leaves a dead Tab stop whenever content fits.
- **B4:** Deleted when WebKit ships and the behavioral `Tab` probe passes in WebKit CI without it. The element and its CSS remain; `registerScrollable(el)` becomes a no-op.
- **Q5:** The static audit reports `warn` for an unbridged overflowing scroller; only the behavioral probe reports `fail` (Axiom 7).
