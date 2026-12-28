# DevTools Diagnostics & Axiomatic Design-Challenge Ledger

This document maps every active `@design-axioms/devtools` and `@design-axioms/interaction` diagnostic rule to its remediation class:

- **Axiomatic primitive** — adopting or restoring an Axiomatic primitive eliminates the whole failure class automatically.
- **Web-native mechanism** — standard Baseline HTML/CSS eliminates the failure class with zero framework runtime.
- **Manual step → Axiomatic design challenge** — a normative check that currently has to ask authors for manual CSS or DOM adjustments. Keeping the check is justified precisely because it surfaces a real algebraic or ergonomic problem that Axiomatic has not yet turned into a first-class primitive.

Every default finding in `@design-axioms/devtools` must be (a) actionable, (b) clear about the underlying failure, and (c) explicit about its structural remediation — with a standing presumption that needing manual CSS is a design challenge to characterize here rather than hide.

## Active Rules (`beta` Release Channel)

| Check / Rule | Severity | Channel | Remediation Class | Structural Mechanism or Named Design Challenge |
|---|---|---|---|---|
| `overflow.document` | `error` | `stable` | Axiomatic primitive | Replace fixed widths with adaptive `@design-axioms/layout` primitives (`Switcher`, `Grid`, or `<axiomatic-scroll>` / `Shelf`). |
| `overflow.container` | `warning` | `stable` | Axiomatic primitive / Web-native | Wrap intentional overflow in `<axiomatic-scroll>` or `Shelf`, truncate single-line labels with `text-overflow: ellipsis`, or adapt with `Switcher` / `min-inline-size: 0`. |
| `zoom-readiness.{px-only, px-heavy, scale-delta}` | `error` / `warning` | `stable` | Web-native mechanism | Author font sizes in `rem` so `200%` root text scaling propagates uniformly. *(Design challenge: typographic scale tokens in `@design-axioms/layout` or a typography pillar.)* |
| `spacing-algebra.gap-inversion` | `warning` | `stable` | Axiomatic primitive | Add `data-axm-enclosure` between nested groups or tighten inner `data-axm-attachment` so inner separation stays smaller than outer separation. |
| `layout.path-independence-latch` / `layout.resize-observer-loop` | `error` | `stable` | Axiomatic primitive | Remove width-history-dependent CSS/JS overrides so `@design-axioms/layout` converges purely from the current slot width. |
| `sibling-coherence.mixed-switcher` (`#24`) | `warning` | `beta` | Manual step → Design challenge | Currently asks authors to align peer row content budgets or attachment tiers. **Design challenge:** cohort `Switcher` coordination across sibling rows in `@design-axioms/layout`. |
| `sticky-viewport.{share, scroll-padding}` (`#21`) | `error` / `warning` | `beta` | Axiomatic primitive / Web-native | Use `@design-axioms/layout` `Shell` or set `html { scroll-padding-top }` and unstick secondary chrome at narrow widths / `200%` zoom. |
| `optical-grouping.collapse` (`#22`) | `warning` | `beta` | Axiomatic primitive | Add `data-axm-enclosure`, `data-axm-divider`, a 2-edge indent step, or a hairline rail so hit-target padding does not erase Gestalt grouping. |
| `color-contrast.opacity-dimmed` (`#36`) | `error` / `warning` | `beta` | Axiomatic primitive (escape hatch) | Replace `opacity` text dimming with solved `@design-axioms/color` text grades (`.text-subtle` / `.text-subtlest`). |
| `color-contrast.escape-hatch` (`#36`) | `error` / `warning` | `beta` | Axiomatic primitive (escape hatch) | Remove hardcoded color/background overrides inside solved `.surface-*` containers and use `.text-high` / `.text-strong` / `.text-subtle` / `.text-subtlest`. |
| `color-contrast.apca-text` (`unaxiomatized-color`, `#36`) | `error` / `warning` | `beta` | Axiomatic primitive | Adopt solved `@design-axioms/color` `.surface-*` + `.text-*` grades so APCA contrast holds across light and dark polarity. |
| `color-contrast.apca-text` (`syntax-token`, `#36`) | `error` / `warning` | `beta` | Manual step → Design challenge | Currently asks authors to adjust Shiki/code theme tokens per color scheme. **Design challenge:** APCA-solved syntax-highlighting token palettes derived from `@design-axioms/color` surfaces. |
| `forced-colors.inverted-surface-border` (`#23`) | `warning` | `beta` | Axiomatic primitive | Use `@design-axioms/color` inverted surface tokens (which emit `CanvasText` fallback borders automatically) or `.border-interactive`. |
| `forced-colors.switch-boundary` (`#23`) | `warning` | `beta` | Web-native / Axiomatic primitive | Prefer native `<input type="checkbox">` or `.border-interactive` (`1px solid CanvasText`) under `@media (forced-colors: active)`. |
| `forced-colors.active-state-indistinguishable` (`#23`) | `warning` | `beta` | Manual step → Design challenge | Currently asks authors to add non-background borders/outlines (and avoid `transparent` inactive borders that Chromium paints as `ButtonText`). **Design challenge:** semantic active/selected state utilities in `@design-axioms/color` that guarantee Forced-Colors distinction automatically. |
| `interaction.no-nested-interactive` | `error` | `stable` | Web-native mechanism | Move nested actions to adjacent non-overlapping siblings so each control has one activation target. |
| `interaction.semantic-controls-and-toggles` | `error` / `warning` | `stable` | Web-native mechanism | Use native `<button>` / `<a href>` and keep toggle labels invariant while conveying state via `aria-pressed`. |
| `interaction.native-close-request` | `error` | `stable` | Web-native mechanism | Use native `<dialog>` or `popover="auto"` so light-dismiss, `Escape`, and platform Back gestures work automatically. |
| `interaction.explore-without-commit` | `error` | `stable` | Web-native mechanism | Separate exploration from commitment using native disclosure/popover patterns. |
| `interaction.state-survives-resize` | `error` | `stable` | Axiomatic primitive / Web-native | Avoid unmounting/remounting responsive controls across breakpoints; arrange the same DOM nodes via `@design-axioms/layout` (`Switcher`, `Shell`, `More`). |
| `interaction.focus-survives-close` | `error` | `stable` | Web-native mechanism | Open modals via `dialog.showModal()` and use native `popover="auto"` (without global `Escape` handlers blurring active inputs) so the browser restores focus to the trigger. |
| `interaction.pointer-drag-parity` | `error` / `warning` | `stable` | Web-native mechanism | Pair drag handles with native `<input type="range">` or discrete buttons (WCAG 2.5.7), and pair `:hover` reveals on hidden controls with `:focus-within`. |
| `interaction.hash-target-visible` | `error` / `warning` | `stable` | Web-native / Axiomatic primitive | Ensure `#hash` targets exist, are focusable (`tabindex="-1"` with `:target`/`:focus` styling), and clear sticky headers via scrollport `scroll-padding-block-start` or `@design-axioms/layout` `Shell`. |
| `interaction.scrollable-region-focusable` | `error` / `warning` | `stable` | Axiomatic primitive | Wrap overflowing non-interactive scrollports in `<axiomatic-scroll>` (or `@design-axioms/layout` `Shelf`) so keyboard users can reach and scroll them. |
| `interaction.target-size-minimum` (WCAG 2.5.8 & overlap) | `error` | `stable` | Manual step → Design challenge | Normative 24×24px floor + non-overlapping hit boxes stay active everywhere; non-normative `<28px` / `visionOS` advisories are opt-in (`includeAdvisories: true`) until solved structurally. **Design challenge:** modality-aware density and coarse-pointer target-sizing contracts in `@design-axioms/layout` so dense desktop chrome adapts cleanly to touch/coarse pointers without hand-authored media queries. |
| `interaction.read-only-audit` | `error` | `stable` | Auditor self-invariant | Internal guard ensuring static (non-probed) Interaction audits never mutate the inspected DOM. |

## Maintenance Rule

When adding a new check to `@design-axioms/devtools` or `@design-axioms/interaction`, or graduating an existing check across channels:

1. Classify its remediation in the table above.
2. If it currently requires manual CSS or DOM adjustments, name the Axiomatic design challenge it implies so future pillar work can eliminate the whole failure class.
