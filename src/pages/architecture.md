---
title: Architecture
navigationTitle: Architecture
permalink: /architecture/index.html
description: "How Axiomatic's packages fit together across Color, Layout, Interaction, Elements (RFC 0004), and DevTools: artifact roles, Light-DOM composition, cascade layers, and runtime boundaries."
canonical: https://axioms.design/architecture/
layout: editorial
section: architecture
category: Foundations
stylesheets:
  - assets/color.css
  - assets/site.css
scripts:
  - assets/architecture.js
---

# Architecture

<p class="editorial-lead text-strong">Axiomatic is not a general-purpose UI toolkit, and its packages do not share one shape. Color solves contrast ahead of time into CSS. Layout pairs CSS primitives with a small intrinsic coordinator. Interaction and DevTools stay out of your production bundle. Elements (RFC 0004, Stage 1) completes native Baseline 2026 HTML with the small set of Light-DOM relation hosts and scoped CSS contracts needed so Color, Layout, and Interaction actually meet in real controls.</p>

<p class="editorial-lead text-strong">Together, those pieces form the semantic foundation described in the <a href="/manifesto/index.html">Manifesto</a> (while narrower kits built on top, such as interactive documentation instruments, stay separate from the core). Because every package targets the same Light DOM and CSS cascade, you can adopt one on its own or combine several without adapter glue. Read the <a href="https://github.com/design-axioms/axioms-site/blob/main/docs/WEB-NATIVE-ARCHITECTURE.md">Web-Native Architecture baseline</a> for the full ownership rules.</p>

<section class="arch-section specimen-wide border-decorative" id="packages" aria-labelledby="packages-heading">
  <h2 id="packages-heading">What each package owns</h2>
  <axiomatic-scroll class="data-table-wrap">
    <table class="data-table">
      <thead>
        <tr>
          <th>Package</th>
          <th>What you author</th>
          <th>What it computes or verifies</th>
          <th>Shipping footprint</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Color</strong><br /><code class="nowrap">@design-axioms/color</code><br /><code class="nowrap">@design-axioms/color-ui</code></td>
          <td>Surfaces (<code data-token=".surface-card">.surface-card</code>, <code data-token=".surface-action">.surface-action</code>), text emphasis (<code data-token=".text-high">.text-high</code>), hue (<code data-token=".hue-brand">.hue-brand</code>)</td>
          <td>APCA contrast solving, <code>light-dark()</code>, <code class="nowrap">prefers-contrast: more</code>, <code class="nowrap">forced-colors</code></td>
          <td>Generated CSS (0 KB JS); optional browser solver and Light-DOM UI kit</td>
        </tr>
        <tr>
          <td><strong>Layout</strong><br /><code class="nowrap">@design-axioms/layout</code></td>
          <td>Groups (<code data-token="data-axm=Stack">Stack</code>, <code data-token="data-axm=Shelf">Shelf</code>, <code>Cluster</code>, <code data-token="data-axm=Switcher">Switcher</code>, <code>Grid</code>, <code>PairList</code>, <code>Shell</code>), <code data-token="data-axm-atom">data-axm-atom</code>, optional <code>More</code>, <code>Inline</code>, and <code>Scroll</code></td>
          <td>Per-group inline-size measurement, DOM-preserving overflow reparenting, and keyboard scrollport focus</td>
          <td>CSS plus zero-dependency intrinsic coordinator</td>
        </tr>
        <tr>
          <td><strong>Interaction</strong><br /><code class="nowrap">@design-axioms/interaction</code></td>
          <td>Native HTML controls (<code>&lt;a&gt;</code>, <code>&lt;button&gt;</code>, <code data-token="<dialog>">&lt;dialog&gt;</code>, <code data-token="popover=auto">popover="auto"</code>, <code>&lt;input type="range"&gt;</code>, <code>&lt;input type="radio"&gt;</code>)</td>
          <td>Playwright auditor (<code data-token="audit()">audit(page)</code>) covering static invariants plus resize, close-request, and focus-return probes</td>
          <td>0 KB production runtime (devDependency and pattern guide)</td>
        </tr>
        <tr>
          <td><strong>DevTools &amp; Features</strong><br /><code class="nowrap">@design-axioms/devtools</code><br /><code class="nowrap">@design-axioms/features</code></td>
          <td>Your app routes audited in CI via <code>auditUrl()</code> / <code>axm-devtools</code> or inspected live via <code>&lt;axm-devtools&gt;</code>, plus build-time <code>features.json</code> channels</td>
          <td>Multi-viewport overflow, <code>200%</code> zoom readiness, gap provenance, path-independence latches, coarse-pointer checks, and physical stripping of nightly flags</td>
          <td>0 KB production runtime (devDependency, Shadow DOM overlay, build-time defines)</td>
        </tr>
        <tr>
          <td><strong>Elements</strong> <em>(RFC 0004, Stage 1)</em><br /><code class="nowrap">@design-axioms/elements</code></td>
          <td>Light-DOM relation hosts (<code>&lt;axm-choice&gt;</code>, <code>&lt;axm-popover&gt;</code>) and styled native HTML (<code>&lt;dialog&gt;</code>, <code>&lt;search&gt;</code>, radios)</td>
          <td>Scoped <code>@layer axm.elements</code> top-layer defaults, implicit CSS Anchor Positioning, Forced Colors borders, and opt-in popover-to-modal focus handoff</td>
          <td>Provisional CSS-first contracts (zero Shadow DOM; explored in the HTML lab)</td>
        </tr>
      </tbody>
    </table>
  </axiomatic-scroll>
</section>

<section class="arch-section specimen-wide border-decorative" id="composition" aria-labelledby="composition-heading">
  <h2 id="composition-heading">One Light DOM, one cascade</h2>
  <div class="beats">
    <div class="beat">
      <p class="beat-label text-subtle">Model A: Light DOM by default</p>
      <p class="text-strong">Every author-facing primitive and <code>&lt;axm-*&gt;</code> relation host stays in Light DOM with zero Shadow DOM. Color's <code>.surface-*</code> inheritance, Layout's <code>[data-axm]</code> grouping, native <code>&lt;form&gt;</code> participation, <code>&lt;label for&gt;</code>, and <code>commandfor</code> work across engines without cross-root forwarding hacks. The single deliberate Shadow DOM boundary is <code>&lt;axm-devtools&gt;</code>, which isolates its live inspector overlay from the page it audits.</p>
    </div>
    <div class="beat">
      <p class="beat-label text-subtle">One cascade layer order</p>
      <p class="text-strong">Color tokens (<code>axm.tokens</code>, <code>axm.surfaces</code>), Layout rules (<code>axm.layout</code>), Elements contracts (<code>axm.elements</code>), and site styles share one declared <code>@layer</code> order with <code>axm.sim</code> and <code>axm.regimes</code> at the top. Real OS preferences (<code>prefers-contrast: more</code> and <code>forced-colors: active</code>) always outrank preview simulations and author overrides.</p>
    </div>
  </div>
</section>

<section class="arch-section specimen-wide border-decorative" id="overflow-seam" aria-labelledby="seam-heading">
  <h2 id="seam-heading">Where Layout meets Interaction: row overflow</h2>
  <p class="text-strong">When a row of actions runs out of room, <code>@design-axioms/layout/more</code> moves overflowing items into a native <code>popover="auto"</code> panel. It uses <code data-token="moveBefore">ParentNode.moveBefore()</code> where supported so focus and DOM state stay intact, and marks the closed panel <code>inert</code> so off-row items never trap focus or leak into the accessibility tree. Narrow the row below and open <strong>More</strong> to try it.</p>
  <div class="conditions" style="margin-block: 1rem">
    <label for="arch-seam-width" class="text-strong" style="font-size: 0.88rem">Row width</label>
    <input type="range" id="arch-seam-width" min="180" max="480" step="10" value="290" style="inline-size: min(16rem, 100%)" />
    <label class="width-field text-subtle" title="Edit row width in pixels">
      <input id="arch-seam-width-num" type="number" min="180" max="480" step="10" value="290" aria-label="Row width in pixels" />
      <span aria-hidden="true">px</span>
    </label>
  </div>
  <article class="compare-card surface-workspace text-high hue-brand border-decorative" aria-labelledby="panel-mode-title">
    <div class="compare-head">
      <h3 id="panel-mode-title">Native <code>popover="auto"</code> overflow panel</h3>
      <span class="badge"><code>panel</code></span>
    </div>
    <p class="text-strong" style="font-size: 0.86rem">The items below are authored in HTML inside <code>#arch-more-row</code>. If the row widens while focus is inside the open popover, the focused item stays put until focus leaves, and then the menu closes.</p>
    <div class="seam-box surface-card text-high border-interactive" id="panel-seam-frame" style="inline-size: 290px">
      <nav id="arch-more-row" class="overflow-row border-decorative" aria-label="Section overflow example" tabindex="-1">
        <button type="button" data-more-member data-section="Overview" class="mini-btn surface-workspace text-high border-interactive" aria-pressed="true">Overview</button>
        <button type="button" data-more-member data-section="Color" class="mini-btn surface-workspace text-high border-interactive" aria-pressed="false">Color</button>
        <button type="button" data-more-member data-section="Layout" class="mini-btn surface-workspace text-high border-interactive" aria-pressed="false">Layout</button>
        <button type="button" data-more-member data-section="Interaction" class="mini-btn surface-workspace text-high border-interactive" aria-pressed="false">Interaction</button>
        <button type="button" id="arch-more-trigger" class="mini-btn surface-action text-high border-interactive" popovertarget="arch-side-panel">More</button>
        <div id="arch-side-panel" class="more-panel surface-card text-high border-interactive" popover="auto" aria-label="Overflow sections"></div>
      </nav>
    </div>
    <p class="mono text-subtle" id="panel-seam-caption"></p>
  </article>
</section>

<section class="arch-section specimen-wide border-decorative" id="color-seam" aria-labelledby="color-seam-heading">
  <h2 id="color-seam-heading">Where Color meets Interaction: attention channels across regimes</h2>
  <p class="text-strong">Focus (<code>:focus-visible</code>), hash arrival (<code>:target</code>), selection (<code>:checked</code> and <code>aria-pressed</code>), disabled state (<code>GrayText</code>), and status messages stay visually distinct across light, dark, high contrast, and Forced Colors. Floating overlays carry an explicit <code>1px</code> border instead of relying on <code>box-shadow</code>, and sliders stay plain Light-DOM <code>&lt;input type="range"&gt;</code> controls styled by <code>@design-axioms/color/slider.css</code>.</p>
</section>

<section class="arch-section specimen-wide border-decorative" id="doctrine" aria-labelledby="doctrine-heading">
  <h2 id="doctrine-heading">Runtime and verification boundaries</h2>
  <div class="beats">
    <div class="beat">
      <p class="beat-label text-subtle">When runtime JS earns its place</p>
      <p class="text-strong">Runtime code is reserved for cross-element invariants CSS cannot express atomically (<code>Switcher</code>, <code>More</code>, <code>Inline</code>) or narrow, sunsettable bridges for a tracked single-engine holdout (today: keyboard-focusable scrollers in <code>&lt;axiomatic-scroll&gt;</code> while WebKit catches up). Small, self-contained fixes stay copyable HTML/CSS patterns.</p>
    </div>
    <div class="beat">
      <p class="beat-label text-subtle">What automated checks prove</p>
      <p class="text-strong">Web-native behavior spans four layers: HTML semantics, CSS geometry and preferences, browser accessibility API mapping, and physical assistive technology. Automated checks verify the first two and inspect the third where engines expose it, without claiming to verify physical screen readers or hardware gestures they did not run.</p>
    </div>
  </div>
  <div class="card-links" style="margin-block-start: 1rem">
    <a href="/elements/index.html">HTML: The Good Parts &rarr;</a>
    <a href="/interaction/patterns/index.html">Interaction Patterns &rarr;</a>
    <a href="/interaction/auditor/index.html">Auditor Rules &rarr;</a>
    <a href="/interaction/verification/index.html">Verification Ledger &rarr;</a>
    <a href="/layout/research/css-first-axioms.html">Layout CSS-First Axioms &rarr;</a>
    <a href="/api/index.html">API Reference &rarr;</a>
  </div>
</section>

<div class="editorial-colophon specimen-wide border-decorative text-subtle">
  <a href="https://github.com/design-axioms">Axiomatic on GitHub</a>
  <nav class="editorial-colophon-links" aria-label="Additional links">
    <a href="/index.html">Overview</a>
    <a href="/manifesto/index.html">Manifesto</a>
    <a href="/why/index.html">Field Guide</a>
    <a href="/elements/index.html">HTML</a>
    <a href="/api/index.html">API Reference</a>
    <a href="https://www.axioms.design/">Color v1 archive</a>
  </nav>
</div>
