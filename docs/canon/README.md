# Axiomatic Site Canon

This directory holds present-tense Reference and Subsystem Architecture truth for the unified `axioms.design` site.

Everyday documentation for users lives under the published editorial and pillar routes (`/`, `/manifesto/`, `/why/`, `/architecture/`, `/color/**`, `/layout/**`, `/interaction/**`, `/api/`). This canon records the cross-pillar contracts that the site build and shared UI layer maintain.

## Current Baseline

- **Unified site shell:** `axioms-site` builds on `typebook-docs@0.1.0-alpha.2` with `editorial`, `reader`, `lab`, and `chromeless` layout modes and a 6-item masthead (`Manifesto · Field Guide · Color · Layout · Interaction · API`).
- **Cascade ownership:** Global `@layer` order is declared in Typebook (`axm.tokens`, `axm.surfaces`, `axm.states`, `axm.utilities`, `axm.layout`, `axm.typebook.*`, `axm.site.*`, `axm.sim`, `axm.regimes`). Reading and API chrome stay achromatic; pages with live color specimens opt into `@design-axioms/color` (`layer: "axm"`) and lazy `#theme-menu [data-environment-slot]` controls.
- **Pillar assembly:** `pillars/layout` and `pillars/interaction` are mounted from pinned submodules into `.assembled/` at build time. `/interaction/rig/` remains epistemically isolated from Typebook and Axiomatic Color assets; `/layout/studies/sizing/` keeps its `.comparison` monospace `ch` stage sealed.
- **Architectural doctrine:** See [MANIFESTO.md](../MANIFESTO.md) and [WEB-NATIVE-ARCHITECTURE.md](../WEB-NATIVE-ARCHITECTURE.md).
- **Shared Color UI contract:** See [color-ui.md](color-ui.md) (`@design-axioms/color-ui` static token/APCA kit and lazy Lit `<axm-theme-popover>`).
