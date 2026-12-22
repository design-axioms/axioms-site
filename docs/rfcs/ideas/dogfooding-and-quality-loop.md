# Dogfooding and Multi-Model Quality Loop

Status: working idea (not yet an RFC)

## Why

Documentation sites catch obvious layout bugs, but they do not stress-test dense interactive chrome, nested status rows, forms, split views, or live state changes. At the same time, single-model self-review tends to rationalize spacing that looks plausible at a quick glance instead of holding up to real design scrutiny.

## Acceptance bar

> A good designer would be happy to leave the spacing to the algorithm after tuning the semantic knobs, especially once they understand the value of having it work reliably across many different devices without having to think about them case-by-case.

Every layout primitive, Spacing Algebra rule, and `@design-axioms/devtools` inspection view should be judged against that bar on real apps rather than synthetic specimens alone.

## Coupled loop

```
Real app dogfooding
   ├── exposes a layout or spacing gap ──▶ axiomatic-layout (Grid, PairList, Cluster, dynamic Spacing Algebra)
   │                                           └── dogfood back into the app + axioms.design
   └── exposes an authoring blind spot ──▶ @design-axioms/devtools
                                               └── use it directly to debug the app
```

1. **Ground the specimen first:** Capture baseline screenshots across 4 real viewports (`1440px` desktop, `1024px` split-screen, `768px` tablet, `390px` mobile) plus `200%` text zoom.
2. **Adopt semantic knobs on one real view at a time:** Replace hand-rolled layout/spacing CSS with `@design-axioms/layout` (`Stack`, `Shelf`, `Switcher`, `Grid`, `Cluster`, `PairList`, `Shell`, `InlineSwitcher`, `<axiomatic-scroll>`, `data-axm-attachment`, `data-axm-enclosure`, `data-axm-framing`, `--axm-density`) and `@design-axioms/interaction`. Keep a friction log of every place semantic knobs fall short.
3. **Blind multi-model critique in parallel (`glade-board`):**
   - **Astra 6.3 (`work-astra`):** visual hierarchy, rhythm, Gestalt grouping, optical balance, and whether a senior designer would leave the spacing to the algorithm across all 4 viewports.
   - **Fable (`work-fable`):** structural edge cases, mode-flip transitions (`row → column`, `4 → 2 → 1`), spacing-algebra law violations (inner vs. outer separation), and Interaction target/focus collisions.
   - Neither reviewer is told in advance which gaps we suspect, avoiding confirmation bias and single-model priors.
4. **Human review as the taste and priority gate:** Synthesize Astra's and Fable's findings alongside side-by-side screenshots into a tight review artifact. Human reactions decide what becomes a Layout primitive or Spacing Algebra change, what becomes a Devtools feature, and what is simply an app-level semantic adjustment.
5. **Feed back into primitives and devtools:**
   - Repeated spacing failures that cannot be fixed cleanly by tuning semantic knobs become fixtures and changes in `axiomatic-layout`.
   - Repeated questions during review (*"why did this gap / mode / surface resolve to X?"*) define the first concrete features of `@design-axioms/devtools`.

## App sequence

1. **`daily`** (`daily.localhost`) — primary zero-blast-radius specimen. Already uses `@design-axioms/color`, `@design-axioms/layout`, and `@design-axioms/devtools`, with dense multi-region personal command-center UI (`CurrentFocusBand`, `ActiveDelegatesBand`, `CommitmentsColumn`, `CalendarHorizon`, `PrFlowRail`, `PersonalSignalRail`).
2. **`locald-dashboard`** — multi-user developer tool (service lists, status chrome, logs, terminal panes). Real-world product testbed for dense chrome, nested inputs, and `200%` zoom.
3. **`cut-studio`** — high-density creative timeline and canvas workspace (split panes, tool rails, forced-colors control boundaries). Run read-only calibration alongside active feature work and coordinate fixes with the app's maintainers.
4. **`exo3/ui`** — board, RFC rows, and rich prose views as a fourth distinct UI shape.
