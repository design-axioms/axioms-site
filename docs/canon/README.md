# Axiomatic Site Canon

This directory holds present-tense Reference and Subsystem Architecture truth for the unified `axioms.design` site.

Everyday documentation for users lives under the published editorial and pillar routes (`/`, `/manifesto/`, `/why/`, `/architecture/`, `/color/**`, `/layout/**`, `/interaction/**`, `/api/`, `/nightly/`). This canon records the cross-pillar contracts that the site build and shared UI layer maintain.

## Current Baseline

- **Unified site shell & live type unfolding:** `axioms-site` builds on `typebook-docs@0.1.0-alpha.5` via `pnpm build:vercel` (`typebook vercel-output` Build Output API v3), serving static assets alongside the Fluid Compute `/_reader/query` function (`/_reader/inspection`, `/_reader/expansion`, `/_reader/update`) with `editorial`, `reader`, `lab`, and `chromeless` layout modes and a 6-item masthead (`Manifesto · Field Guide · Color · Layout · Interaction · API`).
- **Cascade ownership:** Global `@layer` order is declared in Typebook (`axm.tokens`, `axm.surfaces`, `axm.states`, `axm.utilities`, `axm.layout`, `axm.typebook.*`, `axm.site.*`, `axm.sim`, `axm.regimes`). Reading and API chrome stay achromatic; pages with live color specimens (`/`, `/why/`, `/color/**`) opt into `@design-axioms/color` (`layer: "axm"`) and lazy `#theme-menu [data-environment-slot]` controls.
- **Pillar assembly & subdomain cutovers:** `pillars/color`, `pillars/layout`, `pillars/interaction`, and `pillars/devtools` are mounted from pinned submodules into `.assembled/` at build time (with `/nightly/` reading `pillars/devtools/packages/devtools/features.json` directly and `/api/` exposing `@design-axioms/devtools` and `@design-axioms/features` alongside the three pillars). `color.axioms.design` and `layout.axioms.design` forward via direct 1-hop `308` redirects (with `layout.axioms.design/recover-drafts.html` preserved for origin-scoped draft export), while `axioms.design` retains the 11 legacy Color v1 `307` path-family redirects to `www.axioms.design`. `/interaction/rig/` remains epistemically isolated from Typebook and Axiomatic Color assets; `/layout/studies/sizing/` keeps its `.comparison` monospace `ch` stage sealed.
- **Architectural doctrine:** See [MANIFESTO.md](../MANIFESTO.md) and [WEB-NATIVE-ARCHITECTURE.md](../WEB-NATIVE-ARCHITECTURE.md).
- **Shared Color UI contract:** See [color-ui.md](color-ui.md) (`@design-axioms/color-ui` static token/APCA kit, build-time doc compilers, 6 Light-DOM Lit instruments, zero-solver `./theme-store`, and lazy `<axm-theme-popover>`).
