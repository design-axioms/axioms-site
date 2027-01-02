# Axiomatic Instruments Contract (`@design-axioms/instruments`)

`@design-axioms/instruments` (`design-axioms/axiomatic-instruments`, `Apache-2.0`) owns Axiomatic's domain-blind reading, inspection, and live specimen surfaces over the `--axm-*` solved token contract. It serves both static technical documentation (with a 0 KB static HTML floor for inline tokens and badges) and live operational dashboards (including non-Axiomatic Next.js and Tailwind hosts via `standalone.css`).

Domain-specific application views (protocol timelines, agent turn cards, product workflows) stay outside `design-axioms/`. `@design-axioms/color-ui` retains Color's six math plots and Color build-time doc compilers; `@design-axioms/devtools` retains the read-only audit engine, Playwright/CLI runner, and host-injected `<axm-devtools>` overlay.

## Subpath Exports and Runtime Boundaries

The static, CSS, token, theme-store, and specimen subpaths (`./tokens`, `./tokens.css`, `./controls.css`, `./json/presentation`, `./json/structured-string`, `./prose/changes`, `./prose/reading`, `./specimen`, `./specimen-frame`, `./specimen.css`, `./theme-store`, `./standalone.css`) import zero `lit` and zero `@design-axioms/color` solver code (enforced in `tests/invariants.test.ts`). Inline `<axm-specimen>` (`./specimen`) also imports zero iframe `postMessage` code. The Shadow DOM readers (`./json`, `./prose`) depend on `lit`, and `./theme` depends on `lit` plus lazy `@design-axioms/color/browser`.

| Subpath | Runtime Deps | DOM Model | Responsibility |
| :--- | :--- | :--- | :--- |
| `./tokens` | Zero (pure TS) | Light DOM | `classifyColorToken`, `renderTokenPillHtml`, `createTokenPill`, `renderApcaBadgeHtml`, `renderApcaBadge`, Markdown compiler helpers. |
| `./tokens.css` | CSS only | Light DOM (`@layer axm.instruments`) | Static styles for `.axm-token-pill` and `.apca-badge` with Forced Colors borders. |
| `./controls.css` | CSS only | Light DOM (`@layer axm.instruments`) | Segmented native `<input type="radio">` groups (`.segmented`, `.seg-radio`), `.sr-only`, `.mono`. |
| `./json` | `lit` | Shadow DOM (`adoptedStyleSheets`) | `<axm-json>` (`AxmJsonElement`) adaptive JSON viewer, `EvidenceReader` protocol (`evidenceReaders`, `visibleEvidenceReader`). |
| `./json/presentation`, `./json/structured-string` | Zero (pure TS) | None | Pure JSON preview formatting and embedded JSON-string detection for Node/SSR and browser reuse. |
| `./prose` | `lit` | Shadow DOM (`adoptedStyleSheets`) | `<axm-prose>` (`AxmProseElement`) prose reader and bounded word/block diff viewer. |
| `./prose/changes`, `./prose/reading` | Zero (pure TS) | None | Pure sequence diffing and structured prose-block parsing. |
| `./specimen` | Zero `lit` / zero `postMessage` | Light DOM | `<axm-specimen>` resizable frame, `widthControl`, `clampWidth`, 4-lens radio bar (`normal`, `structure`, `focus`, `agent`), `data-epistemic` badge. |
| `./specimen-frame` | Zero `lit` | Same-origin `<iframe>` bridge | `connectSpecimenFrame`, `createSpecimenIframeBridge`, `applySpecimenTheme`, `snapshotThemeStore` speaking `SpecimenCommandMessage` / `SpecimenStateMessage`. |
| `./specimen.css` | CSS only | Light DOM (`@layer axm.instruments` + donut `@scope`) | Specimen chrome isolated via `@scope (.axm-specimen) to (.axm-specimen-stage)` plus `.axm-specimen-stage > iframe.axm-specimen-iframe` sizing. |
| `./theme-store` | Zero (pure TS) | None | Zero-solver `createThemeStore` / `getThemeStore` managing `scheme`, `regime` (`.hc-simulate`, `.fc-simulate`), and Brand/Accent persistence. |
| `./theme`, `./theme.css` | `lit` + lazy `@design-axioms/color/browser` | Light DOM | Lazy `<axm-theme-popover>`, `mountEnvironmentControl`, and `ReactiveThemeController`. |
| `./standalone.css` | CSS only | Host `:root` bridge | Build-generated from `@design-axioms/color`: pre-solved `--axm-*` tokens (including solved state & semantic diff channels), `@layer` preamble, High Contrast, Forced Colors, and `.dark` / `[data-theme]` `color-scheme` bridges. |

## Split DOM Model and Cascade Layering

- **Light DOM + donut `@scope`:** Inline pills, APCA badges, `<axm-theme-popover>`, and `<axm-specimen>` stay in Model A Light DOM inside `@layer axm.instruments`, using `@scope (.axm-specimen) to (.axm-specimen-stage)` so chrome rules never touch authored specimen markup.
- **Shadow DOM + shared `adoptedStyleSheets`:** `<axm-json>` and `<axm-prose>` are opaque data-in viewers (zero authored HTML slots, form controls, or Layout children) that share `evidenceStyles` inside Shadow DOM, shielding dense `ResizeObserver` trees from unlayered Tailwind `.prose` rules and framework reconcilers while inheriting `--axm-*` tokens and `color-scheme`.
- **Global `@layer` stack:** Every CSS entrypoint starts with the ordered declaration:
  `axm.tokens, axm.surfaces, axm.states, axm.utilities, axm.layout, axm.elements, axm.typebook, axm.instruments, axm.site, axm.sim, axm.regimes`.
  `axm.instruments` sits above `axm.typebook` (so embedded pills and theme popovers win inside reader prose) and below `axm.site`, `axm.sim`, and `axm.regimes`.

## Token Contract and Forced Colors Rules

All instruments read `@design-axioms/color`'s solved `--axm-*` custom properties: surfaces (`--axm-surface`, `--axm-surface-subtle`), text (`--axm-text-high`, `--axm-text-strong`, `--axm-text-subtle`, `--axm-text-subtlest`, `--axm-text-link`, `--axm-text-disabled`), borders (`--axm-border-decorative`, `--axm-border-interactive`, `--axm-border-critical`), and algebraic state/diff channels (`--axm-focus`, `--axm-arrival`, `--axm-selection-surface`, `--axm-selection-text`, `--axm-selection-border`, `--axm-positive`, `--axm-negative`, `--axm-warning`, `--axm-invalid`).

- **Avoid `ButtonBorder` in Forced Colors:** Use `CanvasText` or `ButtonText` (WebKit resolves `ButtonBorder` to white-on-white in light Forced Colors).
- **Non-color diff semantics:** Under `forced-colors: active`, `<ins>` retains underline + `+` labeling and `<del>` retains strikethrough + `−` labeling; selection upgrades to `SelectedItem` / `SelectedItemText` inside `@supports`.
- **Dual initialization:** `<axm-json>` and `<axm-prose>` accept declarative `<script type="application/json">` children for static docs/SSR and reactive JS properties (`.value`, `.label`, `.identity`, `.text`, `.previous`) for dashboards. Reactive properties take precedence; malformed declarative JSON renders a visible `role="alert"` parse-error state with the raw payload.

## Calibrated Content-Authoring Canon

Validated in 4-run clean-room fresh-agent trials across documentation and debug-dashboard prompts:

1. **Prose first; never card-soup:** Prefer plain prose, `<dl>`, or tables for narrative and short status summaries. Use `<axm-json>` for genuinely structured or nested payloads, `<axm-prose>` for multi-sentence diffs or rich prose comparisons, and `<axm-specimen>` only for interactive or width-responsive HTML/CSS demonstrations.
2. **Never wrap static JSON or prose in `<axm-specimen>`:** Simulated or illustrative payloads belong directly in `<axm-json data-epistemic="simulated|illustrative">` or `<axm-prose>`, not inside a `<pre>` wrapped in `<axm-specimen>`.
3. **Choose inline `<axm-specimen>` vs. `./specimen-frame` by browsing context:** Use inline Light-DOM `<axm-specimen>` for container-query and flow specimens. Use `@design-axioms/instruments/specimen-frame` (same-origin `<iframe>`) whenever demonstrating top-layer `<dialog>`, viewport-edge popover flipping, or `@media` breakpoints, because top-layer elements escape an inline resized stage.
4. **Epistemic honesty (`data-epistemic`):** Tag every `<axm-specimen>`, `<axm-json>`, and `<axm-prose>` with `"observed"` (strictly live runtime-fetched or measured data), `"simulated"` (synthetic fault or regime previews), or `"illustrative"` (static documentation examples).
5. **Mandatory zero-JS Light-DOM floor:** Pair every declarative `<script type="application/json">` inside `<axm-json>` or `<axm-prose>` with readable Light-DOM fallback markup (`<pre>` or `<p>`) so JS-off readers see the content; once Shadow DOM attaches, the unslotted fallback stops rendering automatically.
6. **Tailwind `.prose` isolation:** Wrap Light-DOM `<axm-specimen>` inside `.not-prose` when embedding inside unlayered Tailwind Typography `.prose` containers. Shadow-DOM `<axm-json>` and `<axm-prose>` require no `.not-prose` wrapper.
