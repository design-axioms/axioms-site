/**
 * Quiet, zero-JS inline SVG architectural diagrams for `/manifesto/`.
 *
 * All geometry uses `currentColor` and fractional opacities so every figure
 * adapts automatically to Light mode, Dark mode, and Windows Forced Colors
 * without loading `@design-axioms/color` or any client JavaScript.
 *
 * Zero em dashes are used anywhere in figure text or captions so the Manifesto
 * validation invariant remains intact.
 */

const PROJECTION_FIGURE = `<figure class="manifesto-figure" aria-labelledby="fig-projection-cap">
  <svg viewBox="0 0 680 186" role="img" aria-label="One semantic declaration of surfaces, groups, and native controls projects across color regimes, container widths, and input modalities">
    <g fill="none" stroke="currentColor" stroke-width="1.25">
      <!-- Left: Authored declaration -->
      <rect x="8" y="24" width="186" height="138" rx="6" fill="currentColor" fill-opacity="0.03" stroke-opacity="0.35" />
      <text x="24" y="47" fill="currentColor" stroke="none" font-size="11" font-weight="600" letter-spacing="0.06em" opacity="0.65">AUTHOR ONCE</text>
      <rect x="22" y="60" width="158" height="24" rx="4" stroke-opacity="0.28" />
      <text x="32" y="76" fill="currentColor" stroke="none" font-size="12" font-family="ui-monospace, monospace">Surfaces &amp; grades</text>
      <rect x="22" y="92" width="158" height="24" rx="4" stroke-opacity="0.28" />
      <text x="32" y="108" fill="currentColor" stroke="none" font-size="12" font-family="ui-monospace, monospace">Nested groups</text>
      <rect x="22" y="124" width="158" height="24" rx="4" stroke-opacity="0.28" />
      <text x="32" y="140" fill="currentColor" stroke="none" font-size="12" font-family="ui-monospace, monospace">Native controls</text>

      <!-- Middle: Web platform projection -->
      <path d="M 194 72 C 232 72, 232 42, 278 42" stroke-opacity="0.4" />
      <path d="M 194 104 L 278 94" stroke-opacity="0.4" />
      <path d="M 194 136 C 232 136, 232 146, 278 146" stroke-opacity="0.4" />
      <rect x="278" y="16" width="128" height="154" rx="6" stroke-dasharray="3 3" stroke-opacity="0.35" />
      <text x="342" y="84" text-anchor="middle" fill="currentColor" stroke="none" font-size="11" font-weight="600" letter-spacing="0.06em" opacity="0.65">BROWSER &amp; OS</text>
      <text x="342" y="103" text-anchor="middle" fill="currentColor" stroke="none" font-size="12" opacity="0.88">Portable semantics</text>

      <!-- Fan-out to environments -->
      <path d="M 406 42 L 456 36" stroke-opacity="0.4" />
      <path d="M 406 94 L 456 94" stroke-opacity="0.4" />
      <path d="M 406 146 L 456 150" stroke-opacity="0.4" />

      <!-- Right: Environments -->
      <rect x="456" y="12" width="216" height="46" rx="5" stroke-opacity="0.28" />
      <text x="470" y="31" fill="currentColor" stroke="none" font-size="12" font-weight="600">Photometric regimes</text>
      <text x="470" y="48" fill="currentColor" stroke="none" font-size="11" opacity="0.68">Light, dark, high contrast, forced colors</text>

      <rect x="456" y="70" width="216" height="46" rx="5" stroke-opacity="0.28" />
      <text x="470" y="89" fill="currentColor" stroke="none" font-size="12" font-weight="600">Spatial slots &amp; zoom</text>
      <text x="470" y="106" fill="currentColor" stroke="none" font-size="11" opacity="0.68">Main column, rail, split pane, 200% text</text>

      <rect x="456" y="128" width="216" height="46" rx="5" stroke-opacity="0.28" />
      <text x="470" y="147" fill="currentColor" stroke="none" font-size="12" font-weight="600">Input &amp; assistive tech</text>
      <text x="470" y="164" fill="currentColor" stroke="none" font-size="11" opacity="0.68">Keyboard, touch, IME, screen reader, gaze</text>
    </g>
  </svg>
  <figcaption id="fig-projection-cap">Instead of authoring outputs for each permutation, Axiomatic states relationships once and lets the browser project them across preference regimes, container slots, and input modalities.</figcaption>
</figure>`;

const ACT_TWO_FIGURE = `<figure class="manifesto-figure" aria-labelledby="fig-act-two-cap">
  <svg viewBox="0 0 680 170" role="img" aria-label="Comparison between Act One (2014) where JavaScript frameworks rebuilt color, layout, and overlays, and Act Two (2026) where thin relational layers sit directly on Baseline web primitives">
    <g fill="none" stroke="currentColor" stroke-width="1.25">
      <!-- Act One -->
      <rect x="8" y="10" width="314" height="150" rx="6" stroke-opacity="0.28" />
      <text x="24" y="32" fill="currentColor" stroke="none" font-size="11" font-weight="600" letter-spacing="0.06em" opacity="0.65">ACT ONE (2014 HABIT)</text>
      <rect x="24" y="44" width="282" height="58" rx="4" fill="currentColor" fill-opacity="0.05" stroke-opacity="0.35" />
      <text x="36" y="64" fill="currentColor" stroke="none" font-size="12" font-weight="600">Parallel JS UI stack</text>
      <text x="36" y="82" fill="currentColor" stroke="none" font-size="11" opacity="0.72">Hex theme maps, viewport breakpoints, focus traps,</text>
      <text x="36" y="96" fill="currentColor" stroke="none" font-size="11" opacity="0.72">custom portals, manual Escape listeners</text>
      <rect x="24" y="112" width="282" height="34" rx="4" stroke-dasharray="3 3" stroke-opacity="0.3" />
      <text x="36" y="133" fill="currentColor" stroke="none" font-size="11" opacity="0.65">Browser treated as a bare pixel canvas</text>

      <!-- Arrow -->
      <path d="M 330 85 L 350 85 M 344 79 L 350 85 L 344 91" stroke-opacity="0.55" />

      <!-- Act Two -->
      <rect x="358" y="10" width="314" height="150" rx="6" stroke-opacity="0.45" />
      <text x="374" y="32" fill="currentColor" stroke="none" font-size="11" font-weight="600" letter-spacing="0.06em" opacity="0.8">ACT TWO (AXIOMATIC)</text>
      <rect x="374" y="44" width="282" height="36" rx="4" stroke-opacity="0.4" />
      <text x="386" y="66" fill="currentColor" stroke="none" font-size="12" font-weight="600">Thin relational layer (surfaces, groups, audits)</text>
      <rect x="374" y="90" width="282" height="56" rx="4" fill="currentColor" fill-opacity="0.04" stroke-opacity="0.35" />
      <text x="386" y="110" fill="currentColor" stroke="none" font-size="12" font-weight="600">Baseline 2026 web primitives</text>
      <text x="386" y="128" fill="currentColor" stroke="none" font-size="10.5" font-family="ui-monospace, monospace" opacity="0.78">oklch() · light-dark() · @layer · subgrid</text>
      <text x="386" y="141" fill="currentColor" stroke="none" font-size="10" font-family="ui-monospace, monospace" opacity="0.78">&lt;dialog&gt; · popover · CloseWatcher · moveBefore()</text>
    </g>
  </svg>
  <figcaption id="fig-act-two-cap">Act Two gives the browser first claim on color math, cascade order, intrinsic layout, top-layer overlays, and close requests, keeping library code small and built to shrink.</figcaption>
</figure>`;

const PILLAR_SHAPES_FIGURE = `<figure class="manifesto-figure" aria-labelledby="fig-shapes-cap">
  <svg viewBox="0 0 680 156" role="img" aria-label="Each pillar has a distinct runtime shape: Color compiles to 0 KB runtime CSS, Layout uses pure CSS plus a small shared ResizeObserver, and Interaction ships 0 KB client runtime with a dev-time Playwright auditor">
    <g fill="none" stroke="currentColor" stroke-width="1.25">
      <!-- Color -->
      <rect x="8" y="12" width="210" height="132" rx="6" stroke-opacity="0.32" />
      <text x="24" y="34" fill="currentColor" stroke="none" font-size="13" font-weight="600">Color</text>
      <text x="24" y="52" fill="currentColor" stroke="none" font-size="11" font-family="ui-monospace, monospace" opacity="0.7">0 KB runtime JS</text>
      <line x1="24" y1="64" x2="202" y2="64" stroke-opacity="0.16" />
      <text x="24" y="84" fill="currentColor" stroke="none" font-size="11.5" opacity="0.85">Build-time APCA solver</text>
      <text x="24" y="102" fill="currentColor" stroke="none" font-size="11.5" opacity="0.85">emits plain CSS tokens</text>
      <text x="24" y="124" fill="currentColor" stroke="none" font-size="10.5" font-family="ui-monospace, monospace" opacity="0.6">.surface-* · .text-* · .border-*</text>

      <!-- Layout -->
      <rect x="235" y="12" width="210" height="132" rx="6" stroke-opacity="0.32" />
      <text x="251" y="34" fill="currentColor" stroke="none" font-size="13" font-weight="600">Layout</text>
      <text x="251" y="52" fill="currentColor" stroke="none" font-size="11" font-family="ui-monospace, monospace" opacity="0.7">CSS + 1 shared observer</text>
      <line x1="251" y1="64" x2="429" y2="64" stroke-opacity="0.16" />
      <text x="251" y="84" fill="currentColor" stroke="none" font-size="11.5" opacity="0.85">CSS owns geometry &amp; gaps;</text>
      <text x="251" y="102" fill="currentColor" stroke="none" font-size="11.5" opacity="0.85">tiny JS only for atomic fit</text>
      <text x="251" y="124" fill="currentColor" stroke="none" font-size="10.5" font-family="ui-monospace, monospace" opacity="0.6">Switcher · More · Inline</text>

      <!-- Interaction -->
      <rect x="462" y="12" width="210" height="132" rx="6" stroke-opacity="0.32" />
      <text x="478" y="34" fill="currentColor" stroke="none" font-size="13" font-weight="600">Interaction</text>
      <text x="478" y="52" fill="currentColor" stroke="none" font-size="11" font-family="ui-monospace, monospace" opacity="0.7">0 KB client runtime</text>
      <line x1="478" y1="64" x2="656" y2="64" stroke-opacity="0.16" />
      <text x="478" y="84" fill="currentColor" stroke="none" font-size="11.5" opacity="0.85">Copyable native HTML</text>
      <text x="478" y="102" fill="currentColor" stroke="none" font-size="11.5" opacity="0.85">+ read-only test auditor</text>
      <text x="478" y="124" fill="currentColor" stroke="none" font-size="10.5" font-family="ui-monospace, monospace" opacity="0.6">audit(page, { probe: true })</text>
    </g>
  </svg>
  <figcaption id="fig-shapes-cap">A unified philosophy does not force identical package shapes: each pillar ships only the runtime its platform gap actually justifies.</figcaption>
</figure>`;

const VERIFICATION_PIPELINE_FIGURE = `<figure class="manifesto-figure" aria-labelledby="fig-pipeline-cap">
  <svg viewBox="0 0 680 128" role="img" aria-label="Four-stage verification pipeline from HTML and DOM, through CSS geometry and preference regimes, through browser accessibility APIs, to real assistive technology and hardware">
    <g fill="none" stroke="currentColor" stroke-width="1.25">
      <!-- Stage 1 -->
      <rect x="8" y="14" width="146" height="62" rx="5" stroke-opacity="0.35" />
      <text x="20" y="37" fill="currentColor" stroke="none" font-size="12" font-weight="600">1. HTML &amp; DOM</text>
      <text x="20" y="56" fill="currentColor" stroke="none" font-size="10.5" opacity="0.7">Semantics, focus, state</text>

      <path d="M 154 45 L 178 45 M 172 40 L 178 45 L 172 50" stroke-opacity="0.45" />

      <!-- Stage 2 -->
      <rect x="178" y="14" width="146" height="62" rx="5" stroke-opacity="0.35" />
      <text x="190" y="37" fill="currentColor" stroke="none" font-size="12" font-weight="600">2. CSS &amp; Regimes</text>
      <text x="190" y="56" fill="currentColor" stroke="none" font-size="10.5" opacity="0.7">Boxes, gaps, contrast</text>

      <path d="M 324 45 L 348 45 M 342 40 L 348 45 L 342 50" stroke-opacity="0.45" />

      <!-- Stage 3 -->
      <rect x="348" y="14" width="146" height="62" rx="5" stroke-opacity="0.35" />
      <text x="360" y="37" fill="currentColor" stroke="none" font-size="12" font-weight="600">3. Browser AAM</text>
      <text x="360" y="56" fill="currentColor" stroke="none" font-size="10.5" opacity="0.7">Platform a11y tree</text>

      <path d="M 494 45 L 518 45 M 512 40 L 518 45 L 512 50" stroke-opacity="0.45" />

      <!-- Stage 4 -->
      <rect x="518" y="14" width="154" height="62" rx="5" stroke-dasharray="4 3" stroke-opacity="0.55" />
      <text x="530" y="37" fill="currentColor" stroke="none" font-size="12" font-weight="600">4. Real AT &amp; Devices</text>
      <text x="530" y="56" fill="currentColor" stroke="none" font-size="10.5" opacity="0.7">VoiceOver, NVDA, touch</text>

      <!-- Brackets underneath -->
      <path d="M 8 88 L 8 96 L 324 96 L 324 88" stroke-opacity="0.4" />
      <text x="166" y="114" text-anchor="middle" fill="currentColor" stroke="none" font-size="11" opacity="0.72">Layer 1: Automated Playwright &amp; DOM checks</text>

      <path d="M 348 88 L 348 96 L 672 96 L 672 88" stroke-opacity="0.4" />
      <text x="510" y="114" text-anchor="middle" fill="currentColor" stroke="none" font-size="11" opacity="0.72">Layer 2: Real AT &amp; hardware verification</text>
    </g>
  </svg>
  <figcaption id="fig-pipeline-cap">Passing a check at one layer never proves the next: Axiomatic separates automated DOM/geometry checks from real assistive-technology and hardware evidence.</figcaption>
</figure>`;

/**
 * Interleaves quiet zero-JS editorial figures into `docs/MANIFESTO.md` at the
 * essay's four structural turns without modifying a single word of the source
 * prose.
 */
export function injectManifestoDiagrams(prose: string): string {
  const insertions: ReadonlyArray<readonly [string, string]> = [
    [
      "That is what Axiomatic is. You describe surfaces, groups, and user intent in one unified model, and everything you build targets the portable semantics the web already knows how to project everywhere.",
      PROJECTION_FIGURE,
    ],
    [
      "Give the browser first claim on every job it already knows how to do, and hold our own abstractions to a clear standard wherever genuine gaps remain.",
      ACT_TWO_FIGURE,
    ],
    [
      "### 7. Passing a DOM check doesn't prove it works",
      PILLAR_SHAPES_FIGURE,
    ],
    [
      "And when we have not tested a behavior on real assistive technology or hardware, we say it is unverified instead of painting it green.",
      VERIFICATION_PIPELINE_FIGURE,
    ],
  ];

  let result = prose;
  for (const [anchor, figure] of insertions) {
    if (!result.includes(anchor)) {
      throw new Error(`Manifesto diagram anchor not found: ${anchor.slice(0, 48)}`);
    }
    if (anchor.startsWith("### 7.")) {
      result = result.replace(anchor, `${figure}\n\n${anchor}`);
    } else {
      result = result.replace(anchor, `${anchor}\n\n${figure}`);
    }
  }
  return result;
}
