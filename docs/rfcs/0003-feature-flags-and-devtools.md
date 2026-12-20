---
stage: available
---

# RFC: Cross-Org Feature Stability Channels and `@design-axioms/devtools`

## Summary

Establish a shared cross-organization feature-flag and stability-channel architecture across `@design-axioms/*` (`color`, `layout`, `interaction`, `devtools`, and `axioms-site`), combining Ember's tri-state `features.json` lifecycle with Rust's explicit stability and tracking contracts so experimental capabilities are physically absent from stable artifacts and docs while available for opt-in evaluation on a `nightly` channel. Apply this model immediately to `@design-axioms/devtools` (`0.1.0-alpha.6`): ship the core browser-injectable engine, Playwright/CLI runner (with coarse-pointer mobile emulation), and live Shadow DOM `<axm-devtools>` overlay on the release channel, plus 3 implemented `exploring` checks (`AXM_DEVTOOLS_STICKY_VIEWPORT`, `AXM_DEVTOOLS_SIBLING_COHERENCE`, `AXM_DEVTOOLS_OPTICAL_GROUPING`) and 3 deferred `proposed` placeholders (`AXM_DEVTOOLS_TRACK_MISMATCH`, `AXM_DEVTOOLS_CONTENT_STRESS`, `AXM_DEVTOOLS_ATOM_CONTRACT`) in `features.json`.

## Motivation

Real-app dogfooding on `daily` (and initial audits of `axioms.design` and `locald-dashboard`) exposed two recurring organizational needs:

1. **Accumulating evidence without prematurely freezing public contracts.** Axiomatic ships across four independent package repositories plus `axioms-site`. We want to experiment with ambitious capabilities — heuristic layout checks in DevTools and future experimental primitives such as cohort `Switcher`s in Layout — without bloating release bundles, silently breaking stable consumers, or cluttering `axioms.design` with half-baked APIs. (Meanwhile, straightforward baseline fixes such as Forced-Colors inverted-surface borders in `@design-axioms/color@0.1.0-alpha.5` ship directly on the release channel without needing a feature flag.)
2. **Automating the cross-pillar checks we had to run by hand.** During `daily` dogfooding, manual Playwright scripts caught `+63px` mobile overflow, fixed `px` root fonts that defeated `200%` text scaling, container-level rail clipping invisible to document `scrollWidth`, Spacing Algebra `inner >= outer` gap inversions, and path-dependent `Switcher[allocation="equal"]` latches. Turning those into a reusable `@design-axioms/devtools` engine (Playwright/CLI first, live `<axm-devtools>` browser overlay second) keeps every real-app pass grounded in objective measurements.

Without a shared stability-channel contract, each repo will either invent ad-hoc runtime flags (leaking experimental bytes and behavior into release builds) or hold experiments on long-lived branches where nobody can dogfood them together.

## Guide-Level Explanation

### Three independent questions: Availability, Stability, Activation

Every experimental capability in Axiomatic separates three concerns:

| Dimension | Question | Mechanism |
|---|---|---|
| **Availability** | Does this build contain the capability? | Compile-time channel selection (`stable` vs. `nightly`) |
| **Stability** | What compatibility commitment have we made? | Per-repo `features.json` manifest + lifecycle stage |
| **Activation** | Does this application opt into running it? | Explicit import path, attribute, or CLI/API option |

A nightly feature can be **available** in `@design-axioms/devtools@nightly` without being **activated** by default (for instance, synthetic content stress should never mutate a page unless the caller explicitly enables it). Conversely, a graduated feature can be **stable** without being turned on automatically in every audit.

### Two release channels to start

- **Release (`stable` build channel, npm `alpha` / `latest`):** Contains only graduated capabilities (`enabled: true`). Nightly-only features (`enabled: null`) and disabled features (`enabled: false`) are **physically absent** from published JS, CSS, TypeScript declarations, and default `axioms.design` docs.
- **Nightly (`nightly` build channel, npm `nightly` dist-tag, version `X.Y.Z-nightly.YYYYMMDD.N`):** Contains graduated capabilities plus nightly-only experiments (`enabled: null`), surfaced via explicit opt-in entrypoints and documented under `axioms.design/nightly/`.

### Federated ownership with one canonical vocabulary

Each repository owns its own `features.json` manifest so experiments never block on a central registry release. A tiny zero-runtime-dependency dev package (`@design-axioms/features`) provides the shared schema, naming validator, channel resolver, and `esbuild` entrypoint/define helper. `axioms-site` reads pinned submodule `features.json` manifests (starting with `pillars/devtools/packages/devtools/features.json`) directly into `axioms.design/nightly/`.

Canonical flag names follow one org-wide pattern:

```text
AXM_<DOMAIN>_<CAPABILITY>
```

For example:
- `AXM_DEVTOOLS_STICKY_VIEWPORT` (`exploring`, implemented on `nightly`)
- `AXM_DEVTOOLS_SIBLING_COHERENCE` (`exploring`, implemented on `nightly`)
- `AXM_DEVTOOLS_OPTICAL_GROUPING` (`exploring`, implemented on `nightly`)
- `AXM_DEVTOOLS_TRACK_MISMATCH` (`proposed`, deferred pending real-app evidence)
- `AXM_DEVTOOLS_CONTENT_STRESS` (`proposed`, deferred pending real-app evidence)
- `AXM_DEVTOOLS_ATOM_CONTRACT` (`proposed`, deferred pending real-app evidence)
- `AXM_LAYOUT_COHORT_SWITCHER` (future Layout candidate, deferred pending real-app evidence)

Flag names describe the capability's owning domain (never `EXPERIMENTAL`, `NIGHTLY`, or a version number) and stay stable through graduation. Retired flag names are never recycled.

### How `@design-axioms/devtools` uses this model

`@design-axioms/devtools` is built as a two-layer architecture over one pure browser-injectable audit engine (`engine.ts` / `engine.iife.js`):

1. **Layer 1 (shipped on release channel):** Playwright runner (`@design-axioms/devtools/playwright`) and CLI (`axm-devtools audit <url> [--json]`) running deterministic checks across `DEFAULT_VIEWPORTS` (`1440`, `1024`, `768`, `390` with coarse-pointer touch emulation on Chromium, plus `200%` root font scaling):
   - Document + container-level horizontal overflow attribution
   - Zoom readiness (`px` vs. `rem` stylesheet audit including `adoptedStyleSheets` + `200%` body font-size delta)
   - Spacing Algebra gap provenance (`inner > outer` without an enclosure) + live `[data-axm]` group telemetry
   - Path-independence latch & `ResizeObserver` loop detection
   - Unified `@design-axioms/interaction` visible-only, pointer-regime-aware target and accessibility audit pass
2. **Layer 2 (shipped on release channel):** Zero-dependency Shadow DOM `<axm-devtools>` browser overlay (`@design-axioms/devtools/overlay`) rendering the exact same `runEngineAudit(document)` findings and live `[data-axm]` layout groups with non-enumerable `element` refs for exact bounding-box highlighting without polluting host DOM or styles.
3. **Nightly laboratory (`nightly` channel, explicit opt-in):** 3 implemented `exploring` checks (`sticky-viewport`, `sibling-coherence`, `optical-grouping`) plus 3 `proposed` placeholders (`track-mismatch`, `content-stress`, `atom-contract`) whose calibration and implementation priority are gated by real-app dogfooding evidence.

## Reference-Level Explanation

### `features.json` manifest schema

Each participating package repository places a `features.json` at its root (or package root):

```json
{
  "$schema": "./node_modules/@design-axioms/features/schema.json",
  "schemaVersion": 1,
  "package": "@design-axioms/devtools",
  "features": {
    "AXM_DEVTOOLS_CONTENT_STRESS": {
      "enabled": null,
      "stage": "exploring",
      "title": "Synthetic content stress",
      "tracking": "https://github.com/design-axioms/axiomatic-devtools/issues/1",
      "activation": "explicit",
      "entries": {
        "js": "./experimental/content-stress"
      },
      "docs": "experiments/content-stress",
      "introduced": "0.1.0-nightly"
    }
  }
}
```

#### Tri-state `enabled` semantics (Ember model)

| `enabled` | Included in `stable` | Included in `nightly` | Meaning |
|---|---:|---:|---|
| `false` | No | No | Parked or withdrawn |
| `null` | No | Yes | Nightly-only experiment |
| `true` | Yes | Yes | Graduated to release channel |

#### Lifecycle `stage` invariants (Rust + Ember model)

`stage` progresses through `proposed → exploring → accepted → stabilizing → stable` (or `withdrawn`). Build validation enforces:
- `stage: "stable"` requires `enabled: true`.
- `stage: "withdrawn"` requires `enabled: false`.
- Every `enabled: null` entry must carry a valid `tracking` issue URL before publishing.

### Build-time compilation (JS, CSS, and Types)

Gate the **module graph first** and individual branches second:
- **JS / TypeScript:** Generate channel-specific `exports` maps and entrypoints; pass resolved boolean constants via `esbuild` `define` so disabled/nightly branches are dead-code eliminated in `stable` builds with zero runtime flag overhead.
- **CSS:** Experimental CSS ships either as dedicated per-feature entrypoints (e.g., `@design-axioms/layout/experimental/cohort-switcher.css`, absent from `stable`) or via a generated `@import` graph bundled by `esbuild`. Experimental selectors must remain scoped to their activation attribute so loading a nightly stylesheet never alters existing compositions. Never use CSS custom properties or `@supports` as compilation flags.
- **CI invariants:** Every PR validates `features.json`, builds and tests both `stable` and `nightly`, and verifies that `stable` pack tarballs contain zero nightly entrypoints or symbols.

### Typebook documentation integration

- **Stable docs (`axioms.design` — shipped):** Stable API pages omit nightly-only exports and check identifiers (enforced via `ExperimentalCheckId = string & {}`, ambient `env.d.ts` compile-time defines, and CI boundary checks), while exposing a quiet link to **Nightly experiments** (`/nightly/`).
- **Nightly catalog (`axioms.design/nightly/` — shipped):** `axioms-site` reads `pillars/devtools/packages/devtools/features.json` directly during `scripts/assemble-pillars.ts` and renders every `enabled: null` flag with its stage, activation path, and tracking issue.
- **Native Typebook `@experimental` tagging (evidence-gated follow-up):** Upstream `@experimental AXM_<DOMAIN>_<CAPABILITY>` doc-comment parsing and frontmatter `feature:` filtering in Typebook remain deferred until a second pillar repository adopts `features.json` and warrants native compiler integration.

### `@design-axioms/devtools` finding contract & nightly checks

Every check—stable in-page, nightly experimental, or Playwright runner—emits the shared `DevtoolsFinding<E>` payload (`schemaVersion: 1`, `check`, `rule`, optional `feature`, `severity`, `confidence` (`"confirmed" | "observed" | "heuristic"`), `selector`, `message`, optional structured `evidence`, and a non-enumerable `element` reference on live same-document audits for exact `<axm-devtools>` highlighting without affecting JSON/IPC serialization), alongside per-check `CheckStatus` (`"complete" | "partial" | "unsupported" | "skipped" | "inconclusive"`) so missing coverage is never reported as "0 findings":

**Implemented on `nightly` (`stage: "exploring"`):**
1. **`AXM_DEVTOOLS_STICKY_VIEWPORT` (`sticky-viewport`):** Measures sticky header height as a share of viewport height under normal and `200%` zoom, and verifies `scroll-padding-top` covers sticky chrome so anchored targets are not obscured.
2. **`AXM_DEVTOOLS_SIBLING_COHERENCE` (`sibling-coherence`):** Advisory check detecting repeated rows/cards in one list or grid where sibling `Switcher`s or flex rows wrapped inconsistently (e.g., 1 of 6 headers staying `row` while 5 flip to `column`).
3. **`AXM_DEVTOOLS_OPTICAL_GROUPING` (`optical-grouping`):** Measures optical ink-to-ink vertical air vs. CSS gap across dense sibling clusters to surface visual-grouping collapse when hit-box padding swallows the separation between groups (exempting 2-edge indent steps and rail cues).

**Deferred placeholders (`stage: "proposed"`, evidence-gated):**
4. **`AXM_DEVTOOLS_TRACK_MISMATCH` (`track-mismatch`):** Comparing occupied visual grid/flex columns against declared `@media` topology expectations across width sweeps.
5. **`AXM_DEVTOOLS_CONTENT_STRESS` (`content-stress`):** Explicitly activated, isolated mutation pass injecting long unbreakable tokens and `N ± 1` item counts.
6. **`AXM_DEVTOOLS_ATOM_CONTRACT` (`atom-contract`):** Detecting application CSS overrides that break `[data-axm-atom]` contracts or `ResizeObserver` slot-depth invariants.

## Drawbacks

- **Two build/test passes in CI** (`stable` and `nightly`) add modest CI time to participating repos.
- **Publishing discipline:** Maintaining a separate `nightly` workflow and `nightly` npm dist-tag adds a second release path alongside `release-plan` (mitigated by keeping nightly publishing strictly independent so it can never advance `alpha` or `latest`).
- **Federated manifests:** Without a single monorepo, cross-repo flag references rely on `axioms-site`'s aggregation step to catch duplicate or orphaned flag names.

## Rationale and Alternatives

- **Central flag registry package containing every flag:** Rejected because every new experiment in any pillar would require a coordinated release of the registry package first. Sharing only the schema/compiler in `@design-axioms/features` preserves local autonomy with one vocabulary.
- **Runtime feature flags shipped in stable builds:** Rejected because Axiomatic's core philosophy is minimal/zero runtime overhead; stable consumers should never ship dead experimental code or risk depending on unstable selectors.
- **Three channels (`stable` / `beta` / `nightly`) immediately:** Rejected for now; Axiomatic is still in `0.1.0-alpha.*` and does not yet have the release-train volume that justifies a `beta` channel.
- **Single monolithic `experimental.css`:** Rejected because importing it would activate unrelated experiments simultaneously.

## Prior Art

- **Ember (`features.json` + `@ember/canary-features`):** Tri-state `true` / `false` / `null` feature lifecycle and build-time dead-code stripping.
- **Rust (`#[unstable(feature = "...", issue = "...")]` + nightly channel):** Named capability flags, mandatory tracking issues, explicit opt-in activation, and deliberate stabilization gates.

## Unresolved Questions

- **Settled during implementation (`stage: available`):**
  - `@design-axioms/features` lives at `packages/features` inside `design-axioms/axiomatic-devtools` (sharing workspace + CI) and can be extracted to `design-axioms/axiomatic-features` later if a second pillar repo wants independent ownership.
  - Build-time stripping uses ambient compile-time declarations (`env.d.ts`) + channel-filtered `esbuild` `define` maps and `ExperimentalCheckId = string & {}`, building `./experimental/*` entrypoints only when `AXM_CHANNEL=nightly` and verifying zero nightly tokens leak into any stable `dist/` JS or `.d.ts` file via CI.
  - The live `<axm-devtools>` overlay shipped as a zero-dependency Shadow DOM custom element at `@design-axioms/devtools/overlay` so it works on any app without polluting host styles or `engine.ts` audits.
  - `axiomatic-devtools` is mounted as the 4th submodule (`pillars/devtools`) in `axioms-site`, feeding `/nightly/` directly from `packages/devtools/features.json` and `/api/` from its TypeScript entrypoints.
- **Observe before `recommended` (Stage `3→4`):**
  - Calibrate false-positive rates for `AXM_DEVTOOLS_STICKY_VIEWPORT`, `AXM_DEVTOOLS_SIBLING_COHERENCE`, and `AXM_DEVTOOLS_OPTICAL_GROUPING` across real apps (`locald-dashboard`, `typebook`, `daily`, `axioms.design`) before graduating any of them to `enabled: true`.
  - Gather real-app friction evidence before deciding whether to implement the 3 deferred `proposed` checks (`TRACK_MISMATCH`, `CONTENT_STRESS`, `ATOM_CONTRACT`), add first-class Color checks to DevTools, or wire native `@experimental` parsing into Typebook.

## Future Possibilities

- Upstream Typebook native `@experimental` badge & channel-filter support once a second pillar repository adopts `features.json`.
- First-class Color contrast/regime checks and optional Layer 1b interaction probes in `@design-axioms/devtools` grounded in real dogfooding failures.
- Adopting `features.json` in `axiomatic-layout` (e.g., `AXM_LAYOUT_COHORT_SWITCHER`) if real-app evidence warrants an experimental layout primitive.
