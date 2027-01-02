---
title: Axiomatic — Design from relationships
documentTitle: Axiomatic — Design from relationships
description: "Axiomatic replaces fixed colors, viewport breakpoints, and mouse-first event handlers with relationships the browser can project across surfaces, widths, and input devices."
canonical: https://axioms.design/
layout: editorial
environmentControl: assets/env-control.js
stylesheets:
  - assets/color.css
  - assets/site.css
scripts:
  - assets/home.js
---

# Design from relationships.

<p class="editorial-lead text-strong">Interfaces break when they land somewhere you did not test: a darker surface, a narrower column, a screen reader, a game controller, or a device that does not exist yet. Axiomatic states surfaces, groups, and native controls instead of fixed outputs, so the solver and browser carry them across conditions you never tested. Try all three on one investigation below, or read the <a href="/manifesto/index.html">Manifesto</a>.</p>

<figure class="specimen specimen-wide surface-workspace text-high hue-brand border-decorative" id="specimen" aria-label="Interactive investigation across color, layout, and interaction">
  <figcaption class="toolbar border-decorative">
    <div class="toolbar-left">
      <span class="dial-hint text-subtle">Drag the edge or edit px &middot; Use <strong>Theme</strong> in the header for dark mode, hue &amp; contrast</span>
    </div>
    <fieldset class="inspect-switch radio-segmented">
      <legend class="sr-only">Inspection lens</legend>
      <label class="seg-radio"><input type="radio" name="inspect-lens" value="normal" checked autocomplete="off" /><span>As seen</span></label>
      <label class="seg-radio"><input type="radio" name="inspect-lens" value="structure" autocomplete="off" /><span>Structure</span></label>
      <label class="seg-radio"><input type="radio" name="inspect-lens" value="focus" autocomplete="off" /><span>Focus</span></label>
      <label class="seg-radio"><input type="radio" name="inspect-lens" value="tree" autocomplete="off" /><span>Agent</span></label>
    </fieldset>
  </figcaption>
  <div class="lens-legend border-decorative text-strong" id="lens-legend" hidden>
    <span class="lens-legend-item">
      <span class="legend-hatch" id="legend-swatch" aria-hidden="true"></span>
      <span id="lens-legend-copy"></span>
    </span>
    <span class="mono text-subtle" id="lens-status-readout"></span>
  </div>
  <div class="stage" id="specimen-stage">
    <div id="track">
      <div id="track-width" aria-hidden="true"></div>
      <div id="frame">
        <div class="frame-bar">
          <span class="eyebrow text-subtle">Current investigation</span>
          <label class="width-field text-subtle" title="Edit card width in pixels">
            <input id="width-input" type="number" min="160" max="880" step="8" value="880" aria-label="Investigation card width in pixels" />
            <span aria-hidden="true">px</span>
          </label>
        </div>
        <div class="card-shell">
          <article class="investigation surface-card text-high border-decorative" id="investigation-card" aria-labelledby="case-title">
            <h2 id="case-title" data-source-ref="card">Bound the request-log query</h2>
            <p class="context text-strong">Request-log queries exceed the 30-second runtime budget.</p>
            <div class="action-slot border-decorative">
              <axiomatic-layout>
                <nav id="actions" aria-label="Investigation actions" data-axm="Switcher" data-source-ref="outer">
                  <a data-axm-atom data-source-ref="primary" class="action primary surface-action text-high border-interactive" href="#session">Open investigation session</a>
                  <div id="secondary-actions" data-axm="Switcher" data-source-ref="inner">
                    <a data-axm-atom data-source-ref="secondary" class="text-link" href="#runs">Other runs</a>
                    <a data-axm-atom data-source-ref="secondary" class="text-link" href="#alert">Alert in Vercel</a>
                    <button data-axm-atom data-source-ref="toggle" id="follow" class="action surface-action text-strong border-interactive" type="button" aria-pressed="false">Follow investigation</button>
                  </div>
                </nav>
              </axiomatic-layout>
            </div>
          </article>
          <input id="grip" type="range" min="160" max="880" step="8" value="880" aria-label="Investigation card width" aria-describedby="grip-help" aria-controls="frame" autocomplete="off" />
        </div>
      </div>
    </div>
    <div class="lens-overlay" id="lens-overlay" aria-hidden="true"></div>
  </div>
  <p class="sr-only" id="grip-help">Use Left and Right arrow keys to resize, Shift for larger steps, or Home and End for the limits.</p>
  <section class="destination border-decorative" id="session" aria-labelledby="session-title" tabindex="-1">
    <h3 id="session-title">Investigation session</h3>
    <p class="text-strong">The remediation plan is to bound the request-log query.</p>
    <button type="button" id="open-notes" aria-haspopup="dialog" class="action surface-action text-high border-interactive">Open investigation notes</button>
  </section>
  <section class="destination border-decorative" id="runs" aria-labelledby="runs-title" tabindex="-1">
    <h3 id="runs-title">Other runs</h3>
    <p class="text-strong">Three checks passed in the latest run.</p>
  </section>
  <section class="destination border-decorative" id="alert" aria-labelledby="alert-title" tabindex="-1">
    <h3 id="alert-title">Alert in Vercel</h3>
    <p class="text-strong">The request-log query exceeded its 30-second runtime budget. This is the example alert for this investigation.</p>
  </section>
  <dialog id="notes-dialog" aria-labelledby="notes-title" class="surface-card text-high border-interactive">
    <form method="dialog">
      <h3 id="notes-title">Investigation notes</h3>
      <label for="notes" class="text-strong">Your working note</label>
      <textarea id="notes" rows="4" class="surface-page text-high border-interactive" autofocus>Bound the query window to 15 minutes.</textarea>
      <button class="action surface-action text-high border-interactive">Done</button>
    </form>
  </dialog>
  <div class="projection-drawer border-decorative" id="tree-drawer" hidden>
    <div class="compare-head">
      <strong style="font-size: 0.88rem">Modelled accessibility outline (auditor projection)</strong>
      <span class="mono text-subtle" id="tree-summary"></span>
    </div>
    <pre class="projection-pre surface-page text-high border-decorative" id="agent-yaml-pre"></pre>
  </div>
</figure>

<noscript>
  <p style="margin-block-start: 0.75rem">Enable JavaScript to resize the card, adjust theme hue and contrast, follow the investigation, or open notes.</p>
</noscript>

<section class="authored-section specimen-wide surface-workspace text-high border-decorative" aria-labelledby="authored-title">
  <div class="authored-head">
    <h2 id="authored-title">What the author wrote</h2>
    <fieldset class="authored-tabs radio-segmented">
      <legend class="sr-only">Authored code views</legend>
      <label class="seg-radio"><input type="radio" name="code-view" value="html" checked autocomplete="off" /><span>Markup</span></label>
      <label class="seg-radio"><input type="radio" name="code-view" value="interaction" autocomplete="off" /><span>Patterns</span></label>
      <label class="seg-radio"><input type="radio" name="code-view" value="audit" autocomplete="off" /><span>Checks</span></label>
    </fieldset>
  </div>
  <pre class="projection-pre authored-code surface-page text-high border-decorative" id="authored-code-pre"></pre>
  <p class="install-bar text-subtle" id="authored-install-note"></p>
</section>

<section class="pillars-grid specimen-wide" aria-label="Color, Layout, and Interaction">
  <article aria-labelledby="color-title">
    <h2 id="color-title">Color</h2>
    <p class="text-strong">Declare surfaces like <code data-token=".surface-card">.surface-card</code>, text grades like <code data-token=".text-high">.text-high</code>, and borders like <code data-token=".border-interactive">.border-interactive</code>. Contrast is solved from the surface beneath each element across light mode, dark mode, brand tints, high contrast, and forced colors.</p>
    <axiomatic-layout>
      <div class="card-links" data-axm="Switcher" data-axm-attachment="tight" data-axm-framing="unframed">
        <a data-axm-atom href="/why/index.html#color-proof">Why palettes break</a>
        <a data-axm-atom href="/color/index.html">Color guide</a>
      </div>
    </axiomatic-layout>
  </article>
  <article aria-labelledby="layout-title">
    <h2 id="layout-title">Layout</h2>
    <p class="text-strong">Group related items with nested <code>Switcher</code> blocks and mark leaves with <code>data-axm-atom</code>. Each group measures its own children against its own slot, so the outer row can stack while inner actions stay paired.</p>
    <axiomatic-layout>
      <div class="card-links" data-axm="Switcher" data-axm-attachment="tight" data-axm-framing="unframed">
        <a data-axm-atom href="/why/index.html#layout-proof">Why breakpoints break</a>
        <a data-axm-atom href="/layout/index.html">Layout guide</a>
        <a data-axm-atom href="/layout/playground/index.html">Playground</a>
      </div>
    </axiomatic-layout>
  </article>
  <article aria-labelledby="interaction-title">
    <h2 id="interaction-title">Interaction</h2>
    <p class="text-strong">Author native HTML controls (links, buttons, <code>aria-pressed</code> toggles, <code>&lt;dialog&gt;</code>, and <code>popover="auto"</code>) so every browser projects them to its own input model, then verify the live DOM and focus paths in Playwright with <code>audit(page)</code>.</p>
    <axiomatic-layout>
      <div class="card-links" data-axm="Switcher" data-axm-attachment="tight" data-axm-framing="unframed">
        <a data-axm-atom href="/why/index.html#interaction-proof">Where input breaks</a>
        <a data-axm-atom href="/interaction/index.html">Interaction guide</a>
        <a data-axm-atom href="/elements/index.html">HTML: The Good Parts</a>
      </div>
    </axiomatic-layout>
  </article>
</section>

<p class="specimen-wide text-subtle" style="margin-block: 1.5rem 0; font-size: 0.92rem; line-height: 1.6">Those three meet in real application markup in <a href="/elements/index.html">HTML: The Good Parts</a>, where Baseline 2026 native controls and the provisional <code>@design-axioms/elements</code> contracts (RFC 0004) finish the platform's interactive grammar without a component toolkit.</p>

<div class="editorial-colophon specimen-wide border-decorative text-subtle">
  <a href="https://github.com/design-axioms">Axiomatic on GitHub</a>
  <nav class="editorial-colophon-links" aria-label="Additional links">
    <a href="/manifesto/index.html">Manifesto</a>
    <a href="/why/index.html">Field Guide</a>
    <a href="/elements/index.html">HTML</a>
    <a href="/architecture/index.html">Architecture</a>
    <a href="/api/index.html">API Reference</a>
    <a href="https://www.axioms.design/">Color v1 archive</a>
  </nav>
</div>
