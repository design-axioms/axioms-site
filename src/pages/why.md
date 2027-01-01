---
title: Field Guide — Why Axiomatic
navigationTitle: Field Guide
permalink: /why/index.html
description: "Interactive Field Guide comparing static color palettes, viewport breakpoints, and mouse-first event handlers against relationship-first Color, Layout, and Interaction."
canonical: https://axioms.design/why/
layout: editorial
section: why
category: Foundations
environmentControl: assets/env-control.js
stylesheets:
  - assets/color.css
  - assets/site.css
scripts:
  - assets/why.js
---

# Why interfaces break when conditions change.

<p class="editorial-lead text-strong">Most UI code records answers for one environment: a light background, a wide window, a mouse and a physical keyboard. Move the same component onto a dark panel, a narrow sidebar, a screen reader, a game controller, or hardware that does not exist yet, and those answers stop holding.</p>

<p class="editorial-lead text-strong">Axiomatic treats Color, Layout, and Interaction as the same problem. State the relationship instead of the output, and the browser has what it needs to carry the interface across conditions you never tested. Each proof below separates one common failure from the relationship that replaces it.</p>

<datalist id="why-hue-landmarks">
  <option value="29" label="Red"></option>
  <option value="86" label="Amber"></option>
  <option value="142" label="Green"></option>
  <option value="221" label="Teal"></option>
  <option value="288" label="Violet"></option>
</datalist>

<section class="essay-section specimen-wide border-decorative" aria-labelledby="color-proof">
  <h2 id="color-proof" tabindex="-1">1. Color: surfaces instead of palettes</h2>
  <div class="beats">
    <div class="beat">
      <p class="beat-label text-subtle">The problem</p>
      <p class="text-strong">A color palette gives you swatches, not contrast guarantees. A fixed token like <code>#4b5563</code> reads clearly on a light card, so it passes review. Reuse the same component on a dark surface or a tinted panel and contrast drops below legible limits. Every new surface or theme starts another round of manual re-checking.</p>
    </div>
    <div class="beat">
      <p class="beat-label text-subtle">The solution</p>
      <p class="text-strong">Declare the surface (<code data-token=".surface-card">.surface-card</code>) and the text emphasis (<code data-token=".text-high">.text-high</code>) instead of raw color pairs. The solver computes foreground contrast from the background beneath it, so light mode, dark mode, brand tints, and high contrast re-solve together.</p>
    </div>
  </div>
  <div class="conditions color-proof-controls" style="margin-block: 1.15rem 1rem">
    <fieldset class="segmented radio-segmented">
      <legend class="sr-only">Surface beneath the card</legend>
      <label class="seg-radio"><input type="radio" name="why-color-surface" value="light" checked autocomplete="off" /><span>Light surface</span></label>
      <label class="seg-radio"><input type="radio" name="why-color-surface" value="dark" autocomplete="off" /><span>Dark surface</span></label>
      <label class="seg-radio"><input type="radio" name="why-color-surface" value="tinted" autocomplete="off" /><span>Brand panel</span></label>
    </fieldset>
    <div class="inline-hue-control" id="why-brand-slider-wrap" hidden>
      <label for="why-brand-hue-slider" class="text-subtle" style="font-size: 0.78rem; white-space: nowrap">Brand hue</label>
      <input id="why-brand-hue-slider" type="range" class="axm-color-slider" data-channel="hue" min="0" max="360" step="1" value="288" list="why-hue-landmarks" aria-label="Brand hue" autocomplete="off" />
      <span class="mono text-subtle" id="why-brand-hue-val" style="min-inline-size: 2.6em; text-align: end">288&deg;</span>
    </div>
  </div>
  <div class="compare-grid">
    <article class="compare-card surface-workspace text-high border-decorative" aria-labelledby="hex-title">
      <div class="compare-head">
        <h3 id="hex-title">Problem: fixed token (<code>#4b5563</code>)</h3>
        <span id="hex-apca-badge"></span>
      </div>
      <div class="fixed-token-card" id="fixed-token-card" data-surface="light">
        <strong>Bound the request-log query</strong>
        <p style="margin-block-start: 0.35rem">Request-log queries exceed the 30-second runtime budget. Switch the surface above to dark or brand to see the same token lose contrast.</p>
        <button type="button" class="fixed-token-btn">Follow investigation</button>
      </div>
    </article>
    <article class="compare-card surface-workspace text-high border-decorative" aria-labelledby="axm-color-title">
      <div class="compare-head">
        <h3 id="axm-color-title">Solution: surface-solved roles</h3>
        <span id="axm-apca-badge"></span>
      </div>
      <div class="specimen surface-workspace text-high border-decorative" id="why-axm-color-shell" style="padding: 1rem">
        <div class="investigation surface-card text-high border-decorative" style="padding: 1rem">
          <strong>Bound the request-log query</strong>
          <p class="text-strong" style="margin-block-start: 0.35rem"><code data-token=".surface-card">.surface-card</code> and <code data-token=".text-high">.text-high</code> compute foreground polarity from the enclosing surface. Light, dark, brand hues, and high contrast in <strong>Theme</strong> all re-solve automatically.</p>
          <button type="button" id="why-axm-action-btn" class="action surface-workspace text-high border-interactive" style="margin-block-start: 0.75rem">Follow investigation</button>
        </div>
      </div>
    </article>
  </div>
  <p class="text-subtle" style="margin-block-start: 0.95rem; font-size: 0.88rem"><strong class="text-high">Explore the full contrast matrix &amp; scope boundary:</strong> Inspect every solved surface pair and interactive <code>PaletteGrid</code> in the <a href="/color/index.html">Axiomatic Color guide</a>. Under Windows High Contrast (<code>forced-colors: active</code>), the OS replaces author text colors automatically, so what fails is UI state expressed only with shadows instead of borders and outlines. Use <strong>Forced Colors Preview</strong> under <strong>Theme</strong> in the header to check it.</p>
</section>

<section class="essay-section specimen-wide border-decorative" aria-labelledby="layout-proof">
  <h2 id="layout-proof" tabindex="-1">2. Layout: groups instead of breakpoints</h2>
  <div class="beats">
    <div class="beat">
      <p class="beat-label text-subtle">The problem</p>
      <p class="text-strong">A media query checks the browser window, not the column your card sits in. Even with container queries or flat row wrapping, you have to pick pixel thresholds by hand. Those thresholds stop fitting whenever a label changes length, translates into another language, or scales with user font size.</p>
    </div>
    <div class="beat">
      <p class="beat-label text-subtle">The solution</p>
      <p class="text-strong">Nest <code data-token="data-axm=Switcher">Switcher</code> groups to say which controls belong together. Each group measures its own members against its own slot and switches as a whole, so the outer row can become a column while secondary actions stay paired on one line.</p>
    </div>
  </div>
  <div class="conditions" style="margin-block: 1.15rem 1rem">
    <label for="why-layout-width" class="text-strong" style="font-size: 0.88rem">Slot width</label>
    <input type="range" id="why-layout-width" min="230" max="760" step="10" value="680" style="inline-size: min(20rem, 100%)" />
    <label class="width-field text-subtle" title="Edit comparison slot width in pixels">
      <input id="why-layout-width-num" type="number" min="230" max="760" step="10" value="680" aria-label="Slot width in pixels" />
      <span aria-hidden="true">px</span>
    </label>
    <button type="button" id="why-structure-toggle" class="mini-btn surface-card text-high border-interactive" aria-pressed="true">Show structure</button>
  </div>
  <div class="compare-stack">
    <article class="compare-card surface-workspace text-high border-decorative" aria-labelledby="bp-title">
      <div class="compare-head">
        <h3 id="bp-title">Problem: <code>@media (min-width: 720px)</code></h3>
        <span class="badge badge-fail">Reads window, not slot</span>
      </div>
      <div class="width-demo-box border-interactive" id="bp-demo-box" style="inline-size: 680px">
        <div class="media-row-demo">
          <button type="button" class="action primary surface-action text-high border-interactive">Open investigation session</button>
          <button type="button" class="action surface-action text-high border-interactive">Other runs</button>
          <button type="button" class="action surface-action text-high border-interactive">Follow investigation</button>
        </div>
      </div>
      <p class="text-strong" style="font-size: 0.85rem">Fits at 680px. Narrow the slot below ~560px on a desktop monitor (&ge; 720px) and the row stays horizontal and clips.</p>
    </article>
    <article class="compare-card surface-workspace text-high border-decorative" aria-labelledby="sw-title">
      <div class="compare-head">
        <h3 id="sw-title">Solution: nested <code data-token="data-axm=Switcher">Switcher</code></h3>
        <span class="badge badge-pass" id="sw-arrangement-badge">Measuring&hellip;</span>
      </div>
      <div class="width-demo-box border-interactive why-sw-stage" id="sw-demo-box" style="inline-size: 680px">
        <axiomatic-layout>
          <nav id="why-outer-switcher" aria-label="Investigation actions comparison" data-axm="Switcher" style="--axm-space: 0.85rem">
            <button type="button" data-axm-atom class="action primary surface-action text-high border-interactive">Open investigation session</button>
            <div id="why-inner-switcher" data-axm="Switcher" style="--axm-space: 0.85rem">
              <button type="button" data-axm-atom class="action surface-action text-high border-interactive">Other runs</button>
              <button type="button" data-axm-atom class="action surface-action text-high border-interactive">Follow investigation</button>
            </div>
          </nav>
        </axiomatic-layout>
        <div class="lens-overlay" id="why-sw-overlay" aria-hidden="true"></div>
      </div>
      <p class="text-strong" style="font-size: 0.85rem">All three buttons share one row at 680px. Narrow past ~560px and the outer hatched gap flips horizontal while <em>Other runs</em> and <em>Follow investigation</em> stay paired; narrow past ~320px and the inner group stacks too. Continue in the <a href="/layout/index.html">Layout guide</a> or compose your own hierarchy in the <a href="/layout/playground/index.html">Playground</a>.</p>
    </article>
  </div>
</section>

<section class="essay-section specimen-wide border-decorative" aria-labelledby="interaction-proof">
  <h2 id="interaction-proof" tabindex="-1">3. Interaction: meaning instead of device events</h2>
  <div class="beats">
    <div class="beat">
      <p class="beat-label text-subtle">The problem</p>
      <p class="text-strong">Phones, screen readers, switch controls, game controllers, headsets, and browser agents cannot replay a desktop mouse and keyboard. They work from the DOM, box geometry, top layer, and accessibility tree. Code that relies on pointer hover, raw <code>Escape</code> listeners, overlapping hit boxes, or mutating button labels fails across those modalities even when it looks right with a mouse.</p>
    </div>
    <div class="beat">
      <p class="beat-label text-subtle">The solution</p>
      <p class="text-strong">Author controls in native HTML (<code data-token="<dialog>">&lt;dialog&gt;</code>, <code data-token="popover=auto">popover="auto"</code>, <code>&lt;input type="range"&gt;</code>, <code>&lt;input type="radio"&gt;</code>) so each browser projects activation, dismissal, and state to its own input model. Keep the few focus-recovery gaps as small copyable patterns rather than runtime shims, and verify live geometry and focus paths in Playwright with <code data-token="audit()">audit(page)</code>.</p>
    </div>
  </div>
  <div class="sub-example">
    <h3 class="sub-example-title">One card, four input modalities</h3>
    <p class="text-strong" style="font-size: 0.9rem; max-inline-size: 64ch; margin-block-start: 0.3rem">Both cards below look and click almost identically with a mouse. Switch the modality dial to see what breaks when you leave the pointer behind.</p>
    <div class="conditions" style="margin-block: 0.95rem 0.9rem">
      <fieldset class="segmented radio-segmented">
        <legend class="sr-only">Try this card as</legend>
        <label class="seg-radio"><input type="radio" name="why-modality" value="mouse" checked autocomplete="off" /><span>Mouse</span></label>
        <label class="seg-radio"><input type="radio" name="why-modality" value="keyboard" autocomplete="off" /><span>Keyboard</span></label>
        <label class="seg-radio"><input type="radio" name="why-modality" value="agent" autocomplete="off" /><span>Screen reader &amp; AI</span></label>
        <label class="seg-radio"><input type="radio" name="why-modality" value="touch" autocomplete="off" /><span>Touch, D-pad &amp; gaze</span></label>
      </fieldset>
      <div class="platform-pad" id="mod-tab-controls" hidden>
        <div class="dpad-cluster surface-card border-interactive" role="group" aria-label="Simulate keyboard Tab order">
          <button type="button" class="tab-btn text-high" id="mod-tab-prev" aria-label="Shift+Tab (previous focus stop)" title="Shift+Tab">
            <svg class="hw-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2.5 3.5V12.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /><path d="M9.5 4.5L5.5 8L9.5 11.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /><path d="M6 8H13.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg>
            <span>Tab</span>
          </button>
          <button type="button" class="tab-btn text-high border-decorative" id="mod-tab-next" aria-label="Tab (next focus stop)" title="Tab">
            <span>Tab</span>
            <svg class="hw-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2.5 8H10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /><path d="M6.5 4.5L10.5 8L6.5 11.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /><path d="M13.5 3.5V12.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg>
          </button>
        </div>
      </div>
      <span class="text-subtle" id="modality-hint" style="font-size: 0.82rem"></span>
    </div>
    <div class="compare-grid">
      <article class="compare-card surface-workspace text-high border-decorative anchored-card" aria-labelledby="mod-prob-title">
        <div class="compare-head">
          <h4 id="mod-prob-title" class="card-subhead">Problem: mouse-first shortcuts</h4>
          <span class="badge" id="mod-prob-badge">Looks fine with a mouse</span>
        </div>
        <div class="mod-stage" id="mod-prob-stage">
          <div class="investigation surface-card text-high border-decorative mod-card" id="mod-prob-card" style="padding: 1rem">
            <strong>Bound the request-log query</strong>
            <p class="text-strong" style="font-size: 0.86rem; margin-block-start: 0.25rem">Request-log queries exceed the 30-second runtime budget.</p>
            <div class="mod-actions">
              <div class="inset-tab-wrap">
                <button type="button" class="mini-btn surface-workspace text-high border-interactive inset-tab-btn" id="mod-prob-notes-btn">Open notes</button>
                <a href="#interaction-proof" class="mini-btn surface-card text-high border-interactive inset-open-btn" aria-label="Open session in new window">&#8599;</a>
              </div>
              <button type="button" class="mini-btn surface-workspace text-high border-interactive" id="mod-prob-follow">Follow investigation</button>
              <a href="#interaction-proof" class="text-link hover-only-action" id="mod-prob-alert" tabindex="-1">Alert in Vercel</a>
            </div>
          </div>
          <div class="lens-overlay" id="mod-prob-overlay" aria-hidden="true"></div>
        </div>
        <div class="custom-notes-sheet surface-card text-high border-interactive" id="mod-prob-sheet" role="dialog" aria-label="Notes (custom overlay)" hidden>
          <p style="font-size: 0.82rem; margin-block-end: 0.55rem">Custom <code>&lt;div&gt;</code> overlay: closing drops focus to <code>document.body</code>.</p>
          <button type="button" class="mini-btn surface-workspace text-high border-interactive" id="mod-prob-sheet-close">Close</button>
        </div>
        <p class="text-strong mod-caption" id="mod-prob-caption"></p>
        <pre class="projection-pre surface-page text-high border-decorative mod-tree" id="mod-prob-tree" hidden></pre>
      </article>
      <article class="compare-card surface-workspace text-high border-decorative anchored-card" aria-labelledby="mod-sol-title">
        <div class="compare-head">
          <h4 id="mod-sol-title" class="card-subhead">Solution: native HTML &amp; contracts</h4>
          <span class="badge badge-pass" id="mod-sol-badge">Same look, native controls</span>
        </div>
        <div class="mod-stage" id="mod-sol-stage">
          <div class="investigation surface-card text-high border-decorative mod-card" id="mod-sol-card" style="padding: 1rem">
            <strong>Bound the request-log query</strong>
            <p class="text-strong" style="font-size: 0.86rem; margin-block-start: 0.25rem">Request-log queries exceed the 30-second runtime budget.</p>
            <div class="mod-actions demo-anchor-row">
              <span class="split-action surface-action border-interactive">
                <button type="button" class="split-primary text-high" id="mod-sol-notes-btn" popovertarget="mod-sol-sheet">Open notes</button>
                <a href="#interaction-proof" class="split-secondary text-high border-decorative" aria-label="Jump to interaction proof">&#8599;</a>
              </span>
              <button type="button" class="mini-btn surface-action text-high border-interactive" id="mod-sol-follow" aria-pressed="false">Follow investigation</button>
              <a href="#interaction-proof" class="text-link quiet-action" id="mod-sol-alert">Alert in Vercel</a>
            </div>
          </div>
          <div class="lens-overlay" id="mod-sol-overlay" aria-hidden="true"></div>
        </div>
        <dialog class="picker-popover surface-card text-high border-interactive" id="mod-sol-sheet" popover="auto" aria-labelledby="mod-sol-sheet-title">
          <h5 id="mod-sol-sheet-title" class="sr-only">Investigation notes</h5>
          <p style="font-size: 0.82rem; margin-block-end: 0.55rem">Native <code>&lt;dialog popover="auto"&gt;</code>: closing returns focus to <strong>Open notes</strong>.</p>
          <button type="button" class="mini-btn surface-action text-high border-interactive" id="mod-sol-sheet-close" popovertarget="mod-sol-sheet" popovertargetaction="hide" autofocus>Close</button>
        </dialog>
        <p class="text-strong mod-caption" id="mod-sol-caption"></p>
        <pre class="projection-pre surface-page text-high border-decorative mod-tree" id="mod-sol-tree" hidden></pre>
      </article>
    </div>
  </div>
  <div class="callout-box surface-workspace text-high border-decorative">
    <h3>More interactive proofs beside copyable recipes</h3>
    <p class="text-strong">Three deeper interaction proofs are in the <a href="/interaction/patterns/index.html">Interactive Patterns Cookbook &rarr;</a> alongside their copyable recipes: <strong>Platform dismissal &amp; CJK IME composition</strong>, <strong>Exploration vs. commitment</strong>, and <strong>Focus continuity &amp; list-boundary reordering</strong>. For Baseline 2026 popovers, dialogs, and segmented choices composed together in one live specimen, open <a href="/elements/index.html">HTML: The Good Parts</a>.</p>
  </div>
  <div class="callout-box surface-workspace text-high border-decorative">
    <h3>Running alongside existing checks</h3>
    <p class="text-strong"><code>axe-core</code> checks static ARIA and HTML rules. <code data-token="audit()">audit(page)</code> runs beside it in Playwright to check target overlap, toggle identity, and focus recovery without mutating the page or shipping a client runtime. For cross-pillar viewport overflow, <code>200%</code> zoom, and layout checks in the same Playwright run, use <code>@design-axioms/devtools</code>.</p>
    <pre class="projection-pre surface-page text-high border-decorative" id="why-axe-snippet"></pre>
  </div>
</section>

<section class="essay-section specimen-wide border-decorative" id="together" aria-labelledby="together-title">
  <h2 id="together-title">Why they belong together</h2>
  <p class="text-strong">Color keeps text, borders, and focus indicators legible on any surface or contrast preference. Layout adapts nested groups to their own slot without cloning DOM nodes or losing state. Interaction keeps every control reachable, distinct, and recoverable as that layout changes. <a href="/elements/index.html">HTML: The Good Parts</a> puts all three into native controls so teams do not have to reach for a component toolkit to finish an interface.</p>
  <p class="text-strong">You cannot manually test every combination of theme, column width, language, assistive technology, and input device. When an interface states its surfaces, groups, and controls instead of hardcoding answers for one screen, those guarantees hold across conditions you never had to enumerate.</p>
  <div class="card-links" style="margin-block-start: 1rem">
    <a href="/architecture/index.html" class="action primary surface-action text-high border-interactive">Architecture &rarr;</a>
    <a href="/elements/index.html">HTML: The Good Parts</a>
    <a href="/manifesto/index.html">Read the Manifesto</a>
    <a href="/index.html">Back to overview</a>
  </div>
</section>

<div class="editorial-colophon specimen-wide border-decorative text-subtle">
  <a href="https://github.com/design-axioms">Axiomatic on GitHub</a>
  <nav class="editorial-colophon-links" aria-label="Additional links">
    <a href="/index.html">Overview</a>
    <a href="/manifesto/index.html">Manifesto</a>
    <a href="/elements/index.html">HTML</a>
    <a href="/architecture/index.html">Architecture</a>
    <a href="/api/index.html">API Reference</a>
    <a href="https://www.axioms.design/">Color v1 archive</a>
  </nav>
</div>
