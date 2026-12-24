---
stage: recommended
---

# RFC: Cross-Org Feature Stability Channels and `@design-axioms/devtools`

## Summary

Establish a shared cross-organization feature-flag and stability-channel architecture across `@design-axioms/*` (`color`, `layout`, `interaction`, `devtools`, and `axioms-site`), combining Ember's compile-time `features.json` dead-code-stripping with Rust's explicit capability naming and tracking contracts so lower-channel experiments are physically absent from higher-channel artifacts and default docs. `@design-axioms/features` (`schemaVersion: 2`) models every code-backed flag on one ordered channel ladder (`off < nightly < alpha < beta < stable`, with a future `lts` soak channel above `stable` before removing a graduated flag from source). Applied to `@design-axioms/devtools` (`0.1.0-alpha.12`): the strictly read-only browser-injectable engine (`engine.ts`), unified Playwright/CLI runner (`@design-axioms/devtools/playwright` + `axm-devtools audit`, including Layer 1b behavioral interaction probes via `collectProbes()`), and live Shadow DOM `<axm-devtools>` overlay ship on the release channel, with three checks graduated to `channel: "alpha"` (`AXM_DEVTOOLS_SIBLING_COHERENCE` `#24`, `AXM_DEVTOOLS_FORCED_COLORS_STATE` `#23`, `AXM_DEVTOOLS_STICKY_VIEWPORT` `#21`) and one check soaking at `channel: "nightly"` (`AXM_DEVTOOLS_OPTICAL_GROUPING` `#22`). Per-check progression lives in `features.json` and each flag's GitHub tracking issue (`#21`–`#24`), while unbuilt ideas remain in RFCs and issues rather than `features.json`.

## Motivation

Real-app dogfooding on `daily` (and audits of `axioms.design`, `locald-dashboard`, and `cut-studio`) exposed two recurring organizational needs:

1. **Accumulating evidence without prematurely freezing public contracts.** Axiomatic ships across four independent package repositories plus `axioms-site`. We want to experiment with ambitious capabilities — heuristic layout/accessibility checks in DevTools and future experimental primitives such as cohort `Switcher`s in Layout — without bloating release bundles, silently breaking stable consumers, or cluttering `axioms.design` with half-baked APIs. (Meanwhile, straightforward baseline fixes such as Forced-Colors inverted-surface borders in `@design-axioms/color@0.1.0-alpha.5` ship directly on the release channel without needing a feature flag.)
2. **Automating the cross-pillar checks we had to run by hand.** During `daily` dogfooding, manual Playwright scripts caught `+63px` mobile overflow, fixed `px` root fonts that defeated `200%` text scaling, container-level rail clipping invisible to document `scrollWidth`, Spacing Algebra `inner >= outer` gap inversions, and path-dependent `Switcher[allocation="equal"]` latches. Turning those into a reusable `@design-axioms/devtools` engine (Playwright/CLI first, live `<axm-devtools>` browser overlay second) keeps every real-app pass grounded in objective measurements.

Without a shared stability-channel contract, each repo will either invent ad-hoc runtime flags (leaking experimental bytes and behavior into release builds) or hold experiments on long-lived branches where nobody can dogfood them together.

## Guide-Level Explanation

### Three independent questions: Channel, Activation, and Design Acceptance

Every code-backed feature flag in Axiomatic separates two manifest concerns from design acceptance:

| Dimension | Question | Where it lives |
|---|---|---|
| **Channel** | Which release builds compile this capability in? | `features.json` `channel` (`off < nightly < alpha < beta < stable`) |
| **Activation** | Does an application opt into running it? | `features.json` `activation` (`explicit` vs. `default`) + explicit import/option |
| **Design acceptance** | Has the concept been approved and calibrated? | RFC stage and GitHub tracking issue (`tracking`) |

A nightly feature can be **available** in `@design-axioms/devtools@nightly` without being **activated** by default (for instance, `optical-grouping` requires explicit opt-in via `experimental: true` or the overlay's `Nightly` toggle). Conversely, flags at `channel: "alpha"` (such as `forced-colors-state`, which runs by default when `forced-colors: active` is emulated and reports `CheckStatus: "skipped"` otherwise, and `sticky-viewport`, which graduated after 5-app calibration in `0.1.0-alpha.10`) compile into `nightly` and `alpha` builds while remaining physically stripped from `beta` and `stable` builds.

### Ordered channel ladder (`schemaVersion: 2`)

Every entry in `features.json` represents a **code-backed** flag at one position on the ordered channel ladder:

```text
off  <  nightly  <  alpha  <  beta  <  stable  [ < future lts -> remove flag ]
```

Building a package for channel `C` (`AXM_CHANNEL=nightly | alpha | beta | stable`) compiles in every flag with `entry.channel >= C` and dead-code-strips every flag below `C` (`off` is stripped from all builds):

- **`nightly` (`X.Y.Z-nightly.YYYYMMDD.N`, npm `nightly` dist-tag):** Includes `nightly`, `alpha`, `beta`, and `stable` flags. Surfaces nightly entrypoints under `./experimental/*` and documents them at `axioms.design/nightly/`.
- **`alpha` (`X.Y.Z-alpha.N`, npm `alpha` dist-tag):** Includes `alpha`, `beta`, and `stable` flags. Nightly-only modules, CSS selectors, and `.d.ts` files are physically absent.
- **`beta` / `stable` (npm `beta` / `latest` dist-tags):** Include only flags that have reached `beta` / `stable`; lower-channel flags (including `alpha`-channel checks like `AXM_DEVTOOLS_SIBLING_COHERENCE`) are physically stripped from all bundles.
- **Future `lts` soak point:** Once Axiomatic ships `1.x` / LTS releases, an `lts` channel above `stable` will serve as the soak point before removing a graduated flag and its `since` metadata from source.

### Federated ownership with one canonical vocabulary

Each repository owns its own `features.json` manifest so experiments never block on a central registry release. A zero-runtime-dependency dev package (`@design-axioms/features`) provides the shared `schemaVersion: 2` JSON schema, naming validator, ordered channel resolver, and `esbuild` entrypoint/define helper. `axioms-site` reads pinned submodule `features.json` manifests (starting with `pillars/devtools/packages/devtools/features.json`) directly into `axioms.design/nightly/`.

Canonical flag names follow one org-wide pattern:

```text
AXM_<DOMAIN>_<CAPABILITY>
```

Flag names describe the capability's owning domain (never `EXPERIMENTAL`, `NIGHTLY`, `CANARY`, `ALPHA`, `BETA`, `STABLE`, `LTS`, or a version number) and stay stable as the flag climbs the channel ladder. Retired flag names are never recycled. Unbuilt ideas stay in RFCs and GitHub issues until code exists to gate.

### How `@design-axioms/devtools` uses this model

`@design-axioms/devtools` is built as a two-layer architecture over one pure browser-injectable audit engine (`engine.ts` / `engine.iife.js`):

1. **Layer 1 (release channel):** Unified Playwright runner (`@design-axioms/devtools/playwright`) and CLI (`axm-devtools audit <url> [--json] [--no-probe]`) running deterministic checks across `DEFAULT_VIEWPORTS` (`1440`, `1024`, `768`, `390` with coarse-pointer touch emulation on Chromium, plus `200%` root font scaling):
   - Document + container-level horizontal overflow attribution
   - Zoom readiness (`px` vs. `rem` stylesheet audit including `adoptedStyleSheets` + `200%` body font-size delta)
   - Spacing Algebra gap provenance (`inner > outer` without an enclosure) + live `[data-axm]` group telemetry
   - Path-independence latch (captured cleanly before any behavioral resize probing) & `ResizeObserver` loop detection
   - Unified `@design-axioms/interaction` static + Layer 1b behavioral audit pass: `engine.ts` stays strictly read-only while consuming optional `ObservedRuntimeEvidence` collected via `collectProbes()` (real `Tab` scroll-reachability, `Escape` / CloseRequest overlay dismissal, explore-without-commit, focus return, and `state-survives-resize`), reusing the auditor already bundled in `engine.iife.js` with zero double injection. `auditPage()` defaults `probe: false` (non-mutating on caller-owned pages, recording `CheckStatus: "skipped"` for `interaction-probes`), while `auditUrl()` and `axm-devtools audit` default `probe: true` (opt-out via `--no-probe`), running scroll-reachability and unseen responsive overlay triggers per viewport and `state-survives-resize` once per sweep
   - `AXM_DEVTOOLS_SIBLING_COHERENCE` (`channel: "alpha"`, `activation: "default"`, `#24`), `AXM_DEVTOOLS_FORCED_COLORS_STATE` (`channel: "alpha"`, `activation: "default"`, `#23`), and `AXM_DEVTOOLS_STICKY_VIEWPORT` (`channel: "alpha"`, `activation: "default"`, `#21`) — included in `alpha` and `nightly`, physically stripped from `beta` and `stable`
2. **Layer 2 (release channel):** Zero-dependency Shadow DOM `<axm-devtools>` browser overlay (`@design-axioms/devtools/overlay`) rendering the exact same `runEngineAudit(document)` findings and live `[data-axm]` layout groups with non-enumerable `element` refs for exact bounding-box highlighting without polluting host DOM or styles.
3. **Nightly laboratory (`channel: "nightly"`, `activation: "explicit"`):** Implemented experimental checks soaking for real-app evidence before advancing to `alpha` (currently `AXM_DEVTOOLS_OPTICAL_GROUPING` `#22`).

## Reference-Level Explanation

### `features.json` manifest schema (`schemaVersion: 2`)

Each participating package repository places a `features.json` at its root (or package root):

```json
{
  "$schema": "../features/schema.json",
  "schemaVersion": 2,
  "package": "@design-axioms/devtools",
  "features": {
    "AXM_DEVTOOLS_STICKY_VIEWPORT": {
      "channel": "nightly",
      "title": "Sticky header viewport share & scroll-padding-top audit",
      "tracking": "https://github.com/design-axioms/axiomatic-devtools/issues/21",
      "activation": "explicit",
      "entries": {
        "js": "./experimental/sticky-viewport"
      },
      "introduced": "0.1.0-nightly"
    }
  }
}
```

#### Channel inclusion matrix

| `entry.channel` | `nightly` build | `alpha` build | `beta` build | `stable` build |
|---|---:|---:|---:|---:|
| `"off"` | No | No | No | No |
| `"nightly"` | Yes | No | No | No |
| `"alpha"` | Yes | Yes | No | No |
| `"beta"` | Yes | Yes | Yes | No |
| `"stable"` | Yes | Yes | Yes | Yes |

Validation enforces:
- `schemaVersion === 2` and non-empty `package`.
- Every flag name matches `^AXM_[A-Z0-9]+_[A-Z0-9_]+$` and contains no channel/stability segment (`EXPERIMENTAL`, `NIGHTLY`, `CANARY`, `ALPHA`, `BETA`, `STABLE`, `LTS`).
- Every entry declares a valid `channel` (`off | nightly | alpha | beta | stable`), `activation` (`explicit | default`), and an `https://` GitHub `tracking` issue URL.
- Optional `introduced` records the first release where the flag shipped; optional `since` records the first `stable` release version to guide post-LTS flag cleanup.

### Build-time compilation (JS, CSS, and Types)

Gate the **module graph first** and individual branches second:
- **JS / TypeScript:** Pass resolved boolean constants via `esbuild` `define` (`globalThis.__AXM_FEATURE_<NAME>`) so excluded channels' modules—including public re-exports—are dead-code eliminated with zero runtime flag overhead. Only emit `./experimental/*` JS and `.d.ts` files for entrypoints included in the target channel.
- **CSS:** Experimental CSS ships either as dedicated per-feature entrypoints (e.g., `@design-axioms/layout/experimental/cohort-switcher.css`, absent from higher channels) or via a generated `@import` graph bundled by `esbuild`. Experimental selectors must remain scoped to their activation attribute so loading a nightly stylesheet never alters existing compositions. Never use CSS custom properties or `@supports` as compilation flags.
- **CI invariants:** Every PR validates `features.json`, builds and tests `alpha`, `stable`, and `nightly` (and verifies `beta` stripping), and asserts that `alpha` bundles contain zero nightly tokens/entrypoints and `stable` bundles contain zero `alpha` or `nightly` tokens/entrypoints.

### Typebook documentation integration

- **Stable docs (`axioms.design` — shipped):** Stable API pages omit nightly-only exports and check identifiers (enforced via `ExperimentalCheckId = string & {}`, ambient `env.d.ts` compile-time defines, and CI boundary checks), while exposing a quiet link to **Nightly experiments** (`/nightly/`).
- **Nightly catalog (`axioms.design/nightly/` — shipped):** `axioms-site` reads `pillars/devtools/packages/devtools/features.json` (`schemaVersion: 2`) directly during `scripts/assemble-pillars.ts` and renders every `channel: "nightly"` flag with its activation path and tracking issue.
- **Native Typebook `@experimental` tagging (evidence-gated follow-up):** Upstream `@experimental AXM_<DOMAIN>_<CAPABILITY>` doc-comment parsing and frontmatter `feature:` filtering in Typebook remain deferred until a second pillar repository adopts `features.json` and warrants native compiler integration.

### `@design-axioms/devtools` finding contract & flagged checks

Every check—release in-page, nightly experimental, or Playwright runner—emits the shared `DevtoolsFinding<E>` payload (`schemaVersion: 1`, `check`, `rule`, optional `feature`, `severity`, `confidence` (`"confirmed" | "observed" | "heuristic"`), `selector`, `message`, optional structured `evidence`, and a non-enumerable `element` reference on live same-document audits for exact `<axm-devtools>` highlighting without affecting JSON/IPC serialization), alongside per-check `CheckStatus` (`"complete" | "partial" | "unsupported" | "skipped" | "inconclusive"`) so missing coverage or unmet preconditions (such as `forced-colors-state` outside `forced-colors: active`) are never misreported as "0 findings":

**Code-backed flags in `packages/devtools/features.json`:**
1. **`AXM_DEVTOOLS_SIBLING_COHERENCE` (`channel: "alpha"`, `activation: "default"`, `#24`):** Advisory check detecting repeated rows/cards in one list or grid where sibling `Switcher`s diverged between `row` and `column` (e.g., 1 of 6 headers staying `row` while 5 flip to `column`).
2. **`AXM_DEVTOOLS_FORCED_COLORS_STATE` (`channel: "alpha"`, `activation: "default"`, `#23`):** Graduated from `nightly` in `0.1.0-alpha.9` after 4-app calibration; verifies selected/pressed/current state distinction (including visible descendant cues) and control boundaries under `forced-colors: active` (reporting `CheckStatus: "skipped"` when `forced-colors: active` is inactive).
3. **`AXM_DEVTOOLS_STICKY_VIEWPORT` (`channel: "alpha"`, `activation: "default"`, `#21`):** Graduated from `nightly` in `0.1.0-alpha.10` after 5-app calibration (55 audits across `axioms.design`, `daily`, `locald-dashboard`, `cut-studio`, and `exo3/ui`); measures document-level sticky header height as a share of viewport height under normal and `200%` zoom, ignores inner-pane sticky bars, and verifies `scroll-padding-top` covers sticky chrome on scrollable documents.
4. **`AXM_DEVTOOLS_OPTICAL_GROUPING` (`channel: "nightly"`, `activation: "explicit"`, `#22`):** Measures optical ink-to-ink vertical air vs. CSS gap across dense sibling clusters to surface visual-grouping collapse when hit-box padding swallows separation between groups (exempting 2-edge indent steps, row dividers, and rail cues); soaking in `nightly` pending organic calibration on an untouched app.

**Future candidate ideas (not in `features.json` until code exists):**
- **Track mismatch:** Comparing occupied visual grid/flex columns against declared `@media` topology expectations across width sweeps.
- **Content stress:** Explicitly activated, isolated mutation pass injecting long unbreakable tokens and `N ± 1` item counts.
- **Atom contract:** Detecting application CSS overrides that break `[data-axm-atom]` contracts or `ResizeObserver` slot-depth invariants.

## Drawbacks

- **Multi-channel build/test passes in CI** (`alpha`, `stable`, and `nightly`) add modest CI time to participating repos.
- **Publishing discipline:** Maintaining a separate `nightly` workflow and `nightly` npm dist-tag adds a second release path alongside `release-plan` (mitigated by keeping nightly publishing strictly independent so it can never advance `alpha` or `latest`).
- **Federated manifests:** Without a single monorepo, cross-repo flag references rely on `axioms-site`'s aggregation step to catch duplicate or orphaned flag names.

## Rationale and Alternatives

- **Tri-state `enabled: true | null | false` plus a separate `stage` field (`schemaVersion: 1`, superseded):** Conflated build-channel inclusion with design-acceptance metadata and could not represent `alpha` vs. `beta` vs. `stable` graduation cleanly, while encouraging unbuilt `proposed` placeholders in `features.json`. Replaced in `schemaVersion: 2` by one ordered `channel` field for code-backed flags, leaving design acceptance in RFCs and GitHub tracking issues.
- **Central flag registry package containing every flag:** Rejected because every new experiment in any pillar would require a coordinated release of the registry package first. Sharing only the schema/compiler in `@design-axioms/features` preserves local autonomy with one vocabulary.
- **Runtime feature flags shipped in stable builds:** Rejected because Axiomatic's core philosophy is minimal/zero runtime overhead; stable consumers should never ship dead experimental code or risk depending on unstable selectors.
- **Single monolithic `experimental.css`:** Rejected because importing it would activate unrelated experiments simultaneously.

## Prior Art

- **Ember (`features.json` + `@ember/canary-features`):** Compile-time feature manifest and build-time dead-code stripping across release channels.
- **Rust (`#[unstable(feature = "...", issue = "...")]` + nightly channel):** Named capability flags, mandatory tracking issues, explicit opt-in activation, and deliberate stabilization gates.

## Unresolved Questions

- **Settled (`stage: recommended`):**
  - `@design-axioms/features` lives at `packages/features` inside `design-axioms/axiomatic-devtools` (sharing workspace + CI) and uses `schemaVersion: 2` ordered channels (`off < nightly < alpha < beta < stable`).
  - Build-time stripping uses ambient compile-time declarations (`env.d.ts`) + channel-filtered `esbuild` `define` maps (including exported check wrappers) and `ExperimentalCheckId = string & {}`, emitting `./experimental/*` entrypoints only when included in `AXM_CHANNEL` and verifying zero lower-channel tokens leak into higher-channel `dist/` JS or `.d.ts` files across `alpha`, `beta`, `stable`, and `nightly` CI passes.
  - The live `<axm-devtools>` overlay shipped as a zero-dependency Shadow DOM custom element at `@design-axioms/devtools/overlay` so it works on any app without polluting host styles or `engine.ts` audits.
  - Layer 1b behavioral interaction probing is unified via `collectProbes()` (`@design-axioms/interaction@0.1.0-alpha.10`) and `@design-axioms/devtools/playwright` (`0.1.0-alpha.12`), keeping `engine.ts` strictly read-only, reusing the bundled auditor with zero double injection, defaulting `auditPage()` to `probe: false` (`CheckStatus: "skipped"`) and `auditUrl()` / CLI to `probe: true` (`--no-probe` opt-out), and capturing `layout-latch` baselines before resize probes run.
  - `axiomatic-devtools` is mounted as the 4th submodule (`pillars/devtools`) in `axioms-site`, feeding `/nightly/` directly from `packages/devtools/features.json` and `/api/` from its TypeScript entrypoints.
  - Individual check graduations (such as soaking `AXM_DEVTOOLS_OPTICAL_GROUPING` `#22` in `nightly` and later advancing `alpha` checks to `beta`/`stable`) are governed by `features.json` and each flag's GitHub tracking issue rather than holding the platform RFC open.

## Future Possibilities

- Add an `lts` channel above `stable` as the soak point before removing a graduated flag and its `since` metadata from source.
- Upstream Typebook native `@experimental` badge & channel-filter support once a second pillar repository adopts `features.json`.
- First-class Color contrast/regime checks in `@design-axioms/devtools` grounded in real dogfooding failures (`exo3/ui`, `cut-studio`, `daily`, `locald-dashboard`).
- Adopting `features.json` in `axiomatic-layout` (e.g., `AXM_LAYOUT_COHORT_SWITCHER`) if real-app evidence warrants an experimental layout primitive.
