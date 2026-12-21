/**
 * Quiet, zero-JS editorial structure and figures for `/manifesto/`.
 *
 * - Adds a repeating 4-stop argument map (`.manifesto-map`) at each major
 *   section so readers always see where they are in the essay without a
 *   floating TOC or client JavaScript.
 * - Styles the opening thesis as an editorial lead and two pivotal turns as
 *   quiet Georgia pull-statements.
 * - Structures the Seven Principles with numbered monospace kickers and rules.
 * - Uses responsive HTML/CSS Grid for boxed comparisons (Act One vs. Act Two,
 *   Three Pillar Shapes) so monospace code never overflows, reserving inline
 *   `currentColor` SVG strictly for arrow/connector diagrams (Projection Model
 *   and Verification Pipeline).
 *
 * Zero em dashes are used anywhere in figure text or captions, and
 * `docs/MANIFESTO.md` prose remains verbatim.
 */

const MAP_STOPS = [
  { num: "01", label: "Portable Semantics", href: "#portable-semantics" },
  {
    num: "02",
    label: "Composition",
    href: "#composition-doesnt-stop-at-your-component-tree",
  },
  { num: "03", label: "Act Two", href: "#act-two-of-the-extensible-web" },
  { num: "04", label: "Seven Principles", href: "#seven-principles" },
] as const;

function renderSectionMap(activeIndex: number, anchorId?: string): string {
  const idAttr = anchorId ? ` id="${anchorId}"` : "";
  const items = MAP_STOPS.map((stop, idx) => {
    const current = idx === activeIndex ? ' aria-current="location"' : "";
    return `  <a class="manifesto-map-item" href="${stop.href}"${current}><span class="manifesto-map-num">${stop.num}</span><span>${stop.label}</span></a>`;
  }).join("\n");
  return `<div class="manifesto-map"${idAttr} role="group" aria-label="Manifesto sections">\n${items}\n</div>`;
}

const PROJECTION_FIGURE = `<figure class="manifesto-figure" aria-labelledby="fig-projection-cap">
  <svg viewBox="0 0 680 186" role="img" aria-label="One semantic declaration of surfaces, groups, and native controls projects across color regimes, container widths, and input modalities">
    <g fill="none" stroke="currentColor" stroke-width="1.25">
      <rect x="8" y="24" width="186" height="138" rx="6" fill="currentColor" fill-opacity="0.03" stroke-opacity="0.35" />
      <text x="24" y="47" fill="currentColor" stroke="none" font-size="11" font-weight="600" letter-spacing="0.06em" opacity="0.65">AUTHOR ONCE</text>
      <rect x="22" y="60" width="158" height="24" rx="4" stroke-opacity="0.28" />
      <text x="32" y="76" fill="currentColor" stroke="none" font-size="11.5" font-family="ui-monospace, monospace">Surfaces &amp; grades</text>
      <rect x="22" y="92" width="158" height="24" rx="4" stroke-opacity="0.28" />
      <text x="32" y="108" fill="currentColor" stroke="none" font-size="11.5" font-family="ui-monospace, monospace">Nested groups</text>
      <rect x="22" y="124" width="158" height="24" rx="4" stroke-opacity="0.28" />
      <text x="32" y="140" fill="currentColor" stroke="none" font-size="11.5" font-family="ui-monospace, monospace">Native controls</text>
      <path d="M 194 72 C 232 72, 232 42, 278 42" stroke-opacity="0.4" />
      <path d="M 194 104 L 278 94" stroke-opacity="0.4" />
      <path d="M 194 136 C 232 136, 232 146, 278 146" stroke-opacity="0.4" />
      <rect x="278" y="16" width="128" height="154" rx="6" stroke-dasharray="3 3" stroke-opacity="0.35" />
      <text x="342" y="84" text-anchor="middle" fill="currentColor" stroke="none" font-size="11" font-weight="600" letter-spacing="0.06em" opacity="0.65">BROWSER &amp; OS</text>
      <text x="342" y="103" text-anchor="middle" fill="currentColor" stroke="none" font-size="12" opacity="0.88">Portable semantics</text>
      <path d="M 406 42 L 456 36" stroke-opacity="0.4" />
      <path d="M 406 94 L 456 94" stroke-opacity="0.4" />
      <path d="M 406 146 L 456 150" stroke-opacity="0.4" />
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
  <div class="manifesto-compare">
    <div class="manifesto-panel">
      <span class="manifesto-panel-kicker">Act One (2014 habit)</span>
      <div class="manifesto-layer manifesto-layer-fill">
        <strong>Parallel JS UI stack</strong>
        <span>Hex theme maps, viewport breakpoints, focus traps, custom portals, manual Escape listeners.</span>
      </div>
      <div class="manifesto-layer manifesto-layer-muted">
        <span>Browser treated as a bare pixel canvas.</span>
      </div>
    </div>
    <div class="manifesto-panel manifesto-panel-accent">
      <span class="manifesto-panel-kicker">Act Two (Axiomatic)</span>
      <div class="manifesto-layer">
        <strong>Thin relational layer</strong>
        <span>Surfaces, nested groups, and non-destructive audits.</span>
      </div>
      <div class="manifesto-layer manifesto-layer-fill">
        <strong>Baseline 2026 web primitives</strong>
        <code>oklch()</code>, <code>light-dark()</code>, <code>@layer</code>, <code>subgrid</code>, <code>&lt;dialog&gt;</code>, <code>popover</code>, <code>CloseWatcher</code>, <code>moveBefore()</code>
      </div>
    </div>
  </div>
  <figcaption id="fig-act-two-cap">Act Two gives the browser first claim on color math, cascade order, intrinsic layout, top-layer overlays, and close requests, keeping library code small and built to shrink.</figcaption>
</figure>`;

const PILLAR_SHAPES_FIGURE = `<figure class="manifesto-figure" aria-labelledby="fig-shapes-cap">
  <div class="manifesto-pillars">
    <div class="manifesto-pillar-card">
      <span class="manifesto-pillar-title">Color</span>
      <span class="manifesto-pillar-weight">0 KB runtime JS</span>
      <p class="manifesto-pillar-copy">Build-time APCA solver emits plain CSS tokens.</p>
      <span class="manifesto-pillar-tokens">.surface-* · .text-* · .border-*</span>
    </div>
    <div class="manifesto-pillar-card">
      <span class="manifesto-pillar-title">Layout</span>
      <span class="manifesto-pillar-weight">CSS + 1 shared observer</span>
      <p class="manifesto-pillar-copy">CSS owns geometry and gaps; tiny JS only for atomic fit and one platform bridge.</p>
      <span class="manifesto-pillar-tokens">Switcher · More · Inline</span>
    </div>
    <div class="manifesto-pillar-card">
      <span class="manifesto-pillar-title">Interaction</span>
      <span class="manifesto-pillar-weight">0 KB client runtime</span>
      <p class="manifesto-pillar-copy">Copyable native HTML plus a read-only test auditor.</p>
      <span class="manifesto-pillar-tokens">audit(page, { probe: true })</span>
    </div>
  </div>
  <figcaption id="fig-shapes-cap">A unified philosophy does not force identical package shapes: each pillar ships only the runtime its platform gap actually justifies.</figcaption>
</figure>`;

const VERIFICATION_PIPELINE_FIGURE = `<figure class="manifesto-figure" aria-labelledby="fig-pipeline-cap">
  <svg viewBox="0 0 680 128" role="img" aria-label="Four-stage verification pipeline from HTML and DOM, through CSS geometry and preference regimes, through browser accessibility APIs, to real assistive technology and hardware">
    <g fill="none" stroke="currentColor" stroke-width="1.25">
      <rect x="8" y="14" width="146" height="62" rx="5" stroke-opacity="0.35" />
      <text x="20" y="37" fill="currentColor" stroke="none" font-size="12" font-weight="600">1. HTML &amp; DOM</text>
      <text x="20" y="56" fill="currentColor" stroke="none" font-size="10.5" opacity="0.7">Semantics, focus, state</text>
      <path d="M 154 45 L 178 45 M 172 40 L 178 45 L 172 50" stroke-opacity="0.45" />
      <rect x="178" y="14" width="146" height="62" rx="5" stroke-opacity="0.35" />
      <text x="190" y="37" fill="currentColor" stroke="none" font-size="12" font-weight="600">2. CSS &amp; Regimes</text>
      <text x="190" y="56" fill="currentColor" stroke="none" font-size="10.5" opacity="0.7">Boxes, gaps, contrast</text>
      <path d="M 324 45 L 348 45 M 342 40 L 348 45 L 342 50" stroke-opacity="0.45" />
      <rect x="348" y="14" width="146" height="62" rx="5" stroke-opacity="0.35" />
      <text x="360" y="37" fill="currentColor" stroke="none" font-size="12" font-weight="600">3. Browser AAM</text>
      <text x="360" y="56" fill="currentColor" stroke="none" font-size="10.5" opacity="0.7">Platform a11y tree</text>
      <path d="M 494 45 L 518 45 M 512 40 L 518 45 L 512 50" stroke-opacity="0.45" />
      <rect x="518" y="14" width="154" height="62" rx="5" stroke-dasharray="4 3" stroke-opacity="0.55" />
      <text x="530" y="37" fill="currentColor" stroke="none" font-size="12" font-weight="600">4. Real AT &amp; Devices</text>
      <text x="530" y="56" fill="currentColor" stroke="none" font-size="10.5" opacity="0.7">VoiceOver, NVDA, touch</text>
      <path d="M 8 88 L 8 96 L 324 96 L 324 88" stroke-opacity="0.4" />
      <text x="166" y="114" text-anchor="middle" fill="currentColor" stroke="none" font-size="11" opacity="0.72">Layer 1: Automated Playwright &amp; DOM checks</text>
      <path d="M 348 88 L 348 96 L 672 96 L 672 88" stroke-opacity="0.4" />
      <text x="510" y="114" text-anchor="middle" fill="currentColor" stroke="none" font-size="11" opacity="0.72">Layer 2: Real AT &amp; hardware verification</text>
    </g>
  </svg>
  <figcaption id="fig-pipeline-cap">Passing a check at one layer never proves the next: Axiomatic separates automated DOM and geometry checks from real assistive-technology and hardware evidence.</figcaption>
</figure>`;

/**
 * Enhances `docs/MANIFESTO.md` for `/manifesto/` with repeating zero-JS
 * section maps, editorial lead/pull-statement pacing, numbered principle
 * headers, and responsive figures — keeping the underlying prose verbatim.
 */
export function injectManifestoDiagrams(prose: string): string {
  let result = prose;

  const replaceExact = (target: string, replacement: string) => {
    if (!result.includes(target)) {
      throw new Error(`Manifesto anchor not found: ${target.slice(0, 48)}`);
    }
    result = result.replace(target, replacement);
  };

  // 1. Opening map + editorial lead
  replaceExact(
    "# Axiomatic: Building on the Web's Portable Semantics\n\nHTML (especially paired with CSS and ARIA) is humanity's best effort to create a single set of portable semantics for content and interaction in computing.",
    [
      "# Axiomatic: Building on the Web's Portable Semantics",
      "",
      renderSectionMap(0, "portable-semantics"),
      "",
      `<p class="manifesto-lead">HTML (especially paired with CSS and ARIA) is humanity's best effort to create a single set of portable semantics for content and interaction in computing.</p>`,
    ].join("\n"),
  );

  // 2. Projection figure after opening turn
  replaceExact(
    "That is what Axiomatic is. You describe surfaces, groups, and user intent in one unified model, and everything you build targets the portable semantics the web already knows how to project everywhere.",
    "That is what Axiomatic is. You describe surfaces, groups, and user intent in one unified model, and everything you build targets the portable semantics the web already knows how to project everywhere.\n\n" +
      PROJECTION_FIGURE,
  );

  // 3. Section 02 map + pull-statement
  replaceExact(
    "---\n\n## Composition Doesn't Stop at Your Component Tree",
    `${renderSectionMap(1)}\n\n## Composition Doesn't Stop at Your Component Tree`,
  );
  replaceExact(
    "\nIt composes with the user's environment.\n",
    `\n<p class="manifesto-turn">It composes with the user's environment.</p>\n`,
  );

  // 4. Section 03 map + pull-statement + Act One vs Act Two figure
  replaceExact(
    "---\n\n## Act Two of the Extensible Web",
    `${renderSectionMap(2)}\n\n## Act Two of the Extensible Web`,
  );
  replaceExact(
    "Axiomatic is an attempt to live in Act Two: **stop re-implementing the platform out of habit, and design directly on the primitives the web now provides.**",
    `<p class="manifesto-turn">Axiomatic is an attempt to live in Act Two: stop re-implementing the platform out of habit, and design directly on the primitives the web now provides.</p>`,
  );
  replaceExact(
    "Give the browser first claim on every job it already knows how to do, and hold our own abstractions to a clear standard wherever genuine gaps remain.",
    "Give the browser first claim on every job it already knows how to do, and hold our own abstractions to a clear standard wherever genuine gaps remain.\n\n" +
      ACT_TWO_FIGURE,
  );

  // 5. Section 04 map + numbered principle headers
  replaceExact(
    "---\n\n## Seven Principles",
    `${renderSectionMap(3)}\n\n## Seven Principles`,
  );
  result = result.replace(
    /^### (\d+)\. (.+)$/gm,
    (_m, num: string, title: string) =>
      `<div class="manifesto-principle-head"><span class="manifesto-principle-num">0${num}</span>\n\n### ${title}\n\n</div>`,
  );

  // 6. Pillar shapes figure after Principle 6, Verification pipeline after Principle 7
  replaceExact(
    `<div class="manifesto-principle-head"><span class="manifesto-principle-num">07</span>`,
    `${PILLAR_SHAPES_FIGURE}\n\n<div class="manifesto-principle-head"><span class="manifesto-principle-num">07</span>`,
  );
  replaceExact(
    "And when we have not tested a behavior on real assistive technology or hardware, we say it is unverified instead of painting it green.",
    "And when we have not tested a behavior on real assistive technology or hardware, we say it is unverified instead of painting it green.\n\n" +
      VERIFICATION_PIPELINE_FIGURE,
  );

  return result;
}
