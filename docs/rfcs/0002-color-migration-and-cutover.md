---
stage: recommended
---

# RFC: Color Migration, Interactive Instruments, Live Type Unfolding, and Subdomain Cutovers

## Summary

Bring Axiomatic Color onto axioms.design alongside Layout and Interaction, retiring VitePress and Vue 3. Color's documentation and TypeScript API will build through Typebook, its interactive specimens will move into `@design-axioms/color-ui` as Light-DOM Lit components, and axioms.design will switch to Vercel Build Output so API types unfold live. Once verified, color.axioms.design and layout.axioms.design will forward directly to axioms.design with 308 redirects.

## Motivation

Today, axioms.design serves the Manifesto, the Field Guide, Layout, Interaction, and the nested API reference inside one Typebook shell. Clicking Color in the header is the last jarring break in that experience. It sends readers out to a separate VitePress site on color.axioms.design with smaller body type, VitePress theme variables, Shadow-DOM token pills, client-side syntax highlighting, and interactive grids that still fail basic keyboard and Forced Colors checks.

At the same time, axioms.design still builds as a purely static folder rather than a Vercel Build Output deployment. That leaves live type unfolding disabled on API pages and keeps four legacy Color v1 metadata redirects around in vercel.json.

## Guide-Level Explanation

### Color documentation and API inside axioms.design

Axiomatic Color joins Layout and Interaction as a pinned submodule inside axioms-site. Its fourteen active documentation pages mount under `/color/` in Typebook's reader layout, organized into the same four-band sidebar used by the other pillars (Learn, Adopt, Reference, and Explanation).

Color's standalone "Why" page is retired so the site no longer splits persuasion across two places. Its interactive palette explorer moves into the Field Guide's Color proof, and the Color overview links there directly. In the Getting Started guide, generating the stylesheet moves ahead of running validation, paired with a short explanation of the default-config diagnostics so new adopters understand what those warnings mean.

Static prose elements compile to plain Light-DOM HTML at build time so reading pages stay free of runtime JavaScript. Inline token pills and APCA contrast badges already compile through `@design-axioms/color-ui/tokens`. Live code examples follow the same rule: instead of shipping Shiki to the browser, the build emits dual-theme highlighted markup inside a native `<details>` code toggle beside a Light-DOM surface specimen. Purely visual demonstrations like BorderPreview, GradePreview, and PipelineDiagram also compile to plain HTML and CSS with zero client JavaScript.

In the API section, `@design-axioms/color` joins Layout and Interaction with its subpaths nested cleanly under Color (Browser and UI). Every page under `/color/` opts into the shared Atmosphere popover in the header, reusing the exact same lazy `<axm-theme-popover>` already live on the home page and Field Guide.

### Six interactive Color instruments in `@design-axioms/color-ui`

The remaining six Color specimens are genuinely interactive and port from Vue SFCs to Light-DOM Lit custom elements inside `@design-axioms/color-ui`. Because all six subscribe to the single shared `ReactiveThemeController`, dragging a hue slider or switching contrast regimes updates every live specimen on the page without spinning up duplicate solver loops.

On the Color overview and Surfaces guide, SurfaceTile and SurfaceMap let readers explore polarity and surface elevation live. On Atmosphere, TaperCurve renders the interactive bicone chroma-taper SVG diagram, while PreferencesPreview on the Preferences guide lets readers compare light, dark, high-contrast, and forced-colors regimes side by side.

The two matrix instruments receive a full accessibility rewrite as part of the port. ValidityGrid moves to semantic table headers, real button cells, native popover details, and Forced Colors icons on the Surface × Token matrix. PaletteGrid adds accessible swatch names, pressed states, live-region feedback, and fill-only Forced Colors preservation, powering both the Color demo and the Field Guide's Color proof. Each Color page loads only the interactive instrument it uses, and every page is audited across Chromium, Firefox, and WebKit with `@design-axioms/interaction`.

### Live type unfolding and subdomain cutovers

Switching axioms.design to `typebook vercel-output` (with indexing enabled by default) turns on live type unfolding for every API page across Color, Layout, and Interaction. On the apex domain, all eleven legacy Color v1 path-family redirects stay untouched, while the four stale metadata redirects (`llms.txt`, `llms-full.txt`, `sitemap-index.xml`, and `sitemap-0.xml`) are retired.

Live type unfolding lands in a dedicated follow-up pull request right after `/color/` ships, so serverless query verification never holds up the Color documentation launch. Once live unfolding is verified in production, color.axioms.design and layout.axioms.design switch to direct one-hop 308 redirects pointing to their unified routes on axioms.design. VitePress, Vue 3, and all local docs-build plumbing are then deleted from axiomatic-color, leaving the repository with clean source Markdown and its published packages, previewed through axioms-site.

## Reference-Level Explanation

The migration rolls out in three independently shippable stages so each boundary can be verified on its own.

First, `@design-axioms/color-ui` adds the build-time compilers for live examples and static previews alongside the six Light-DOM Lit instruments (`<axm-surface-tile>`, `<axm-surface-map>`, `<axm-taper-curve>`, `<axm-preferences-preview>`, `<axm-validity-grid>`, and `<axm-palette-grid>`). All six render in Light DOM inside `@layer axm.site.instruments`, subscribe to `ReactiveThemeController`, and ship as a new alpha release of `@design-axioms/color-ui`.

Second, axioms-site pins `pillars/color`, mounts the fourteen Color documentation pages under `/color/` and the nested Color API modules under `/api/`, wires the masthead Color link to `/color/`, and replaces the Field Guide's simplified color proof with `<axm-palette-grid>`. Every mounted page must pass three-engine Playwright checks and `@design-axioms/interaction` audits before merging to production.

Third, a dedicated pull request switches axioms-site from static `typebook build` to `typebook vercel-output` with `vercel.json` redirects merged (keeping the eleven path-family redirects and dropping the four metadata redirects). After verifying live type unfolding, cold-start latency, and memory behavior on a Vercel preview and in production, color.axioms.design and layout.axioms.design cut over via direct 308 redirects, and axiomatic-color deletes VitePress, Vue 3, its legacy Vue components, and its local docs scripts.

## Drawbacks

Porting six interactive specimens to accessible Light-DOM Lit is the largest single UI effort in the consolidation, especially the keyboard and Forced Colors rewrites for ValidityGrid and PaletteGrid.

Enabling Vercel Build Output adds a serverless query function to axioms.design. Cold-start latency and memory behavior need a real preview check before switching production traffic.

## Rationale and Alternatives

Keeping color.axioms.design on VitePress leaves an obvious visual and architectural seam right in the main navigation and forces the project to maintain two styling systems and Vue 3.

Replacing the interactive grids and curves with static screenshots would be faster, but live contrast and polarity exploration is how Axiomatic Color teaches its model. Building them inside `@design-axioms/color-ui` also keeps them reusable for future DevTools work.

Keeping a separate standalone Typebook preview script inside axiomatic-color would duplicate site-assembly glue for a single repo. Holding only source Markdown and packages in axiomatic-color and previewing through axioms-site keeps one build pipeline and zero duplicated config.

## Settled Decisions (Production Observation)

- **Instrument bundle splitting (settled):** Static Color pages ship `0 KB` of instrument JavaScript, while interactive Color pages share one lazy, browser-cached `assets/color-instruments.js` chunk (`69 KB` raw / `21.8 KB` gzipped, mounted only on pages containing `<axm-surface-tile>`, `<axm-surface-map>`, `<axm-taper-curve>`, `<axm-preferences-preview>`, `<axm-validity-grid>`, or `<axm-palette-grid>`). Splitting six micro-chunks would add round-trips across adjacent Color chapters without meaningfully shrinking the shared Lit + `ReactiveThemeController` baseline.
- **Serverless query budgets (verified in production):** Live production measurements against `axioms.design/_reader/expansion?declaration=color.solve&level=1` on Vercel Build Output API v3 (Fluid Compute) with all pillars mounted returned `HTTP 200` (`858 B`) at **`1.54 s` cold-start TTFB**, **`202 ms` first warm hit**, and **`73 ms` steady-state warm TTFB**.
- **Cross-pillar DevTools lift-up (handed off to RFC 0003):** Cross-pillar inspection and automated auditing graduated into the dedicated `@design-axioms/devtools` package (Playwright/CLI runner + zero-dependency Shadow DOM `<axm-devtools>` overlay), leaving `@design-axioms/color-ui` focused cleanly on Color tokens, Atmosphere controls, and Color teaching instruments.

## Future Possibilities

Once all fourteen Color docs and six instruments exercise `@design-axioms/color-ui` in production, RFC 0001 will have the real-use evidence needed to freeze from `available` to `recommended`. Beyond that, observing the integrated site across Color, Layout, and Interaction will show which inspection and environment controls genuinely cross pillars and deserve a shared Axiomatic DevTools package.
