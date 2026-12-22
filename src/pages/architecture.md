---
title: Architecture & Seams
navigationTitle: Architecture & Seams
permalink: /architecture/index.html
description: "Cross-pillar seams and contracts across Axiomatic Color, Layout, and Interaction: independent packages, panel-mode overflow, cascade layers, and platform ownership boundaries."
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

# Three independent packages, one model.

<p class="editorial-kicker text-subtle">Architecture &amp; Seams</p>

<p class="editorial-lead text-strong">Color, Layout, and Interaction share one boundary: your HTML and CSS state the relationships, and the solver or browser handles the projection. None of the packages depend on each other at runtime, so you can adopt one on its own or combine all three. Read the full <a href="https://github.com/design-axioms/axioms-site/blob/main/docs/WEB-NATIVE-ARCHITECTURE.md">Web-Native Architecture doctrine</a> for the platform ownership rules and Q0&ndash;Q6 runtime gate, or the <a href="/manifesto/index.html">founding Manifesto</a> for the philosophy behind them.</p>

<section class="arch-section specimen-wide border-decorative" id="packages" aria-labelledby="packages-heading">
  <h2 id="packages-heading">What you write, and what the system computes</h2>
  <axiomatic-scroll class="data-table-wrap">
    <table class="data-table">
      <thead>
        <tr>
          <th>Package</th>
          <th>What you write</th>
          <th>What the solver or browser handles</th>
          <th>Runtime</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Color</strong><br /><code class="nowrap">@design-axioms/color</code></td>
          <td>Surfaces (<code data-token=".surface-card">.surface-card</code>, <code data-token=".surface-action">.surface-action</code>), text emphasis (<code data-token=".text-high">.text-high</code>), hue (<code data-token=".hue-brand">.hue-brand</code>)</td>
          <td>APCA contrast solving, <code>light-dark()</code>, <code class="nowrap">prefers-contrast: more</code>, <code class="nowrap">forced-colors</code></td>
          <td>Generated CSS (0 KB JS)</td>
        </tr>
        <tr>
          <td><strong>Layout</strong><br /><code class="nowrap">@design-axioms/layout</code></td>
          <td>Groups (<code data-token="data-axm=Stack">Stack</code>, <code data-token="data-axm=Shelf">Shelf</code>, <code>Cluster</code>, <code data-token="data-axm=Switcher">Switcher</code>, <code>Grid</code>, <code>PairList</code>, <code>Shell</code>), <code data-token="data-axm-atom">data-axm-atom</code>, optional <code>More</code> overflow &amp; <code>InlineSwitcher</code></td>
          <td>Per-group inline-size measurement and DOM-preserving overflow reparenting</td>
          <td>Zero dependencies</td>
        </tr>
        <tr>
          <td><strong>Interaction</strong><br /><code class="nowrap">@design-axioms/interaction</code></td>
          <td>Native HTML controls (<code>&lt;a&gt;</code>, <code>&lt;button&gt;</code>, <code data-token="<dialog>">&lt;dialog&gt;</code>, <code data-token="popover=auto">popover="auto"</code>, <code>&lt;input type="range"&gt;</code>, <code>&lt;input type="radio"&gt;</code>)</td>
          <td>Dev-time Playwright auditor (<code data-token="audit()">audit(page)</code>) plus documented HTML/CSS patterns</td>
          <td>0 KB client runtime (devDependency)</td>
        </tr>
        <tr>
          <td><strong>DevTools</strong><br /><code class="nowrap">@design-axioms/devtools</code></td>
          <td>Your existing app routes — audited in CI via <code>auditUrl()</code> / <code>axm-devtools</code> or inspected live via <code>&lt;axm-devtools&gt;</code></td>
          <td>Multi-viewport overflow, <code>200%</code> zoom readiness, Spacing Algebra gap provenance, path-independence latches, coarse-pointer interaction checks, and opt-in nightly heuristics</td>
          <td>0 KB production runtime (devDependency + Shadow DOM overlay)</td>
        </tr>
      </tbody>
    </table>
  </axiomatic-scroll>
</section>

<section class="arch-section specimen-wide border-decorative" id="overflow-seam" aria-labelledby="seam-heading">
  <h2 id="seam-heading">Where Layout meets Interaction: row overflow</h2>
  <p class="text-strong">When a row of actions runs out of room, <code>@design-axioms/layout/more</code> moves overflowing items directly into a native <code>popover="auto"</code> panel — using <code data-token="moveBefore">ParentNode.moveBefore()</code> where available so focus and DOM state stay intact, and keeping the closed panel <code>inert</code> so off-row items never trap focus or leak into the accessibility tree. Narrow the row below and open <strong>More</strong> to try it.</p>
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
    <p class="text-strong" style="font-size: 0.86rem">The items below are authored directly in HTML inside <code>#arch-more-row</code>. If the row widens while focus is inside the open popover, the focused item stays put until focus leaves, then the menu closes cleanly.</p>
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
  <h2 id="color-seam-heading">Where Color meets Interaction: regimes, layers, and light-DOM controls</h2>
  <div class="beats">
    <div class="beat">
      <p class="beat-label text-subtle">One cascade layer order</p>
      <p class="text-strong">Color tokens, Layout rules, reader chrome, and site instruments share one declared <code>@layer</code> order with <code>axm.sim</code> and <code>axm.regimes</code> at the top. Real OS preferences (<code>prefers-contrast: more</code> and <code>forced-colors: active</code>) always outrank simulation previews and author styles.</p>
    </div>
    <div class="beat">
      <p class="beat-label text-subtle">Distinct attention channels</p>
      <p class="text-strong">Focus (<code>:focus-visible</code>), hash arrival (<code>:target</code>), selection (<code>:checked</code> / <code>aria-pressed</code>), disabled state (<code>GrayText</code>), and status messages stay distinct under light, dark, high contrast, and Forced Colors. Sliders stay plain light-DOM <code>&lt;input type="range"&gt;</code> controls styled by <code>@design-axioms/color/slider.css</code>.</p>
    </div>
  </div>
</section>

<section class="arch-section specimen-wide border-decorative" id="doctrine" aria-labelledby="doctrine-heading">
  <h2 id="doctrine-heading">Platform boundaries &amp; pillar references</h2>
  <p class="text-strong">The <a href="https://github.com/design-axioms/axioms-site/blob/main/docs/WEB-NATIVE-ARCHITECTURE.md">Web-Native Architecture doctrine</a> partitions every claim across four interacting domains — HTML semantics, CSS geometry &amp; preferences, accessibility API mapping, and physical assistive technology — and requires every runtime abstraction to clear the Q0&ndash;Q6 gate before merging.</p>
  <p class="text-strong">Detailed recipes, auditor rules, research notes, and verification ledgers live directly inside their owning pillars so each contract has one canonical home:</p>
  <div class="card-links" style="margin-block-start: 0.75rem">
    <a href="/interaction/patterns/index.html">Interaction Patterns &amp; Proofs &rarr;</a>
    <a href="/interaction/auditor/index.html">Auditor &amp; 11 Rules &rarr;</a>
    <a href="/interaction/verification/index.html">Verification Ledger &rarr;</a>
    <a href="/layout/research/css-first-axioms.html">Layout CSS-First Axioms &rarr;</a>
    <a href="/api/index.html">TypeScript API Reference &rarr;</a>
  </div>
</section>

<div class="editorial-colophon specimen-wide border-decorative text-subtle">
  <a href="https://github.com/design-axioms">Axiomatic on GitHub</a>
  <nav class="editorial-colophon-links" aria-label="Additional links">
    <a href="/index.html">Overview</a>
    <a href="/manifesto/index.html">Manifesto</a>
    <a href="/why/index.html">Field Guide</a>
    <a href="https://www.axioms.design/">Color v1 archive</a>
  </nav>
</div>
