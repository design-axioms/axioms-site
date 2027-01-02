---
title: "HTML: The Good Parts"
navigationTitle: HTML
permalink: /elements/index.html
description: "Interactive lab for RFC 0004 (@design-axioms/elements and HTML: The Good Parts): test native Baseline 2026 Light-DOM popovers, segmented choices, and modal dialogs under real viewport edges, narrow widths, Forced Colors, and zero-JS conditions."
canonical: https://axioms.design/elements/
layout: editorial
section: elements
category: Foundations
environmentControl: assets/env-control.js
stylesheets:
  - assets/color.css
  - assets/site.css
scripts:
  - assets/elements.js
---

# HTML does this now.

<p class="editorial-lead text-strong">Top-layer popovers, light-dismiss focus, CSS Anchor Positioning, modal <code>&lt;dialog&gt;</code> commands, and cross-platform close requests are all <strong>Baseline 2026</strong>. The browser runs these interactions natively instead of a JavaScript overlay library.</p>

<p class="editorial-lead text-strong">Open <strong>api actions</strong> below, then click <strong>Filter services</strong>. The menu closes and your cursor stays in the search field. The same markup repeats across twenty rows with zero per-row JavaScript, while the provisional <code>@design-axioms/elements</code> layer (RFC 0004, Stage 1) adds Light-DOM relation hosts (<code>&lt;axm-choice&gt;</code>, <code>&lt;axm-popover&gt;</code>) and scoped CSS so Color, Layout, and Interaction meet in real controls without a UI toolkit.</p>

<div class="elements-intent-strip border-decorative text-subtle">
  <span><strong>Composed from:</strong> <code>&lt;axm-choice&gt;</code> &amp; <code>&lt;axm-popover&gt;</code> &middot; modal <code>&lt;dialog&gt;</code> &middot; <code>&lt;search&gt;</code></span>
  <span><a href="https://github.com/design-axioms/axioms-site/blob/main/docs/rfcs/0004-web-native-elements.md">RFC 0004</a> &middot; <a href="/elements/specimen/no-script.html" target="_blank" rel="noopener">Open without scripts</a></span>
</div>

<section class="elements-bench specimen-wide surface-workspace text-high hue-brand border-decorative" aria-label="Interactive HTML specimen">
  <div class="elements-bench-toolbar border-decorative">
    <fieldset class="inspect-switch radio-segmented">
      <legend class="sr-only">Inspection lens</legend>
      <label class="seg-radio"><input type="radio" name="el-lens" value="normal" checked autocomplete="off" /><span>As seen</span></label>
      <label class="seg-radio"><input type="radio" name="el-lens" value="structure" autocomplete="off" /><span>Structure</span></label>
      <label class="seg-radio"><input type="radio" name="el-lens" value="focus" autocomplete="off" /><span>Focus</span></label>
      <label class="seg-radio"><input type="radio" name="el-lens" value="agent" autocomplete="off" /><span>Agent</span></label>
    </fieldset>
    <div class="elements-width-control">
      <label for="elements-width-range" class="text-subtle">Viewport</label>
      <input id="elements-width-range" type="range" min="260" max="880" step="10" value="680" aria-label="Specimen iframe viewport width in pixels" />
      <label class="width-field text-subtle">
        <input id="elements-width-number" type="number" min="260" max="880" step="10" value="680" aria-label="Specimen viewport width px" />
        <span aria-hidden="true">px</span>
      </label>
    </div>
  </div>
  <div class="elements-bench-grid">
    <axiomatic-scroll class="elements-stage-pane" axis="inline">
      <div class="elements-frame-shell" id="elements-frame-shell">
        <iframe
          id="elements-specimen-frame"
          class="elements-specimen-frame border-decorative"
          src="/elements/specimen/index.html"
          title="Live Baseline 2026 service rows specimen"
        ></iframe>
      </div>
    </axiomatic-scroll>
<aside class="elements-source-pane surface-page border-decorative" aria-label="Authored HTML for row r1">
      <div class="elements-source-head border-decorative">
        <span class="elements-source-title text-subtle">Row r1 HTML</span>
        <button type="button" id="elements-copy-source" class="elements-text-action text-strong">Copy</button>
      </div>
<axiomatic-scroll class="elements-source-scroll">
  <pre class="elements-source-code" id="elements-authored-source"></pre>
</axiomatic-scroll>
</aside>
  </div>
  <div class="elements-trace-bar surface-page border-decorative" aria-live="polite">
    <p class="elements-trace-sentence text-strong" id="elements-trace-sentence">Native HTML is running: try opening api actions, then clicking Filter services.</p>
    <details class="elements-trace-details">
      <summary class="text-subtle">Live browser state &amp; events</summary>
      <dl class="elements-trace-dl text-subtle">
        <div><dt>Focus</dt><dd id="elements-trace-focus">&lt;body&gt;</dd></div>
        <div><dt>Top layer</dt><dd id="elements-trace-showing">none</dd></div>
        <div><dt>States</dt><dd id="elements-trace-states">idle</dd></div>
        <div><dt>Row</dt><dd id="elements-trace-row">r1 (3 visible)</dd></div>
        <div><dt>Last event</dt><dd id="elements-trace-event">Ready</dd></div>
      </dl>
    </details>
  </div>
  <div class="elements-disclosures border-decorative">
    <details class="elements-panel border-decorative">
      <summary class="text-strong">Change the conditions</summary>
      <div class="elements-controls-grid">
        <fieldset class="elements-control-fieldset">
          <legend class="text-subtle">Rows</legend>
          <div class="radio-segmented">
            <label class="seg-radio"><input type="radio" name="el-rows" value="3" checked autocomplete="off" /><span>3 rows</span></label>
            <label class="seg-radio"><input type="radio" name="el-rows" value="20" autocomplete="off" /><span>20 rows</span></label>
          </div>
        </fieldset>
        <fieldset class="elements-control-fieldset">
          <legend class="text-subtle">Viewport corner</legend>
          <div class="radio-segmented">
            <label class="seg-radio"><input type="radio" name="el-corner" value="flow" checked autocomplete="off" /><span>Flow</span></label>
            <label class="seg-radio"><input type="radio" name="el-corner" value="top-left" autocomplete="off" /><span>Top-left</span></label>
            <label class="seg-radio"><input type="radio" name="el-corner" value="top-right" autocomplete="off" /><span>Top-right</span></label>
            <label class="seg-radio"><input type="radio" name="el-corner" value="bottom-left" autocomplete="off" /><span>Bottom-left</span></label>
            <label class="seg-radio"><input type="radio" name="el-corner" value="bottom-right" autocomplete="off" /><span>Bottom-right</span></label>
          </div>
        </fieldset>
        <div class="elements-enhancement-toggle">
          <label class="elements-check-row text-strong">
            <input type="checkbox" id="exp-handoff" autocomplete="off" />
            <span>Enable candidate <code>&lt;axm-popover&gt;</code> &rarr; <code>&lt;dialog&gt;</code> focus handoff</span>
          </label>
          <p class="text-subtle">Off = browser only. Turn on to move the dialog's return-focus target to the visible row trigger on <code>command="show-modal"</code>.</p>
        </div>
      </div>
      <p class="elements-regime-note text-subtle">Use <strong>Theme</strong> in the site header for Dark mode, Hue, High Contrast, and <strong>Forced Colors Preview</strong> (labeled Preview; real OS <code>forced-colors: active</code> always takes precedence).</p>
    </details>
  </div>
</section>

## What the platform handles for you

Each tab below isolates one detail teams used to wire by hand (focus after light-dismiss and cross-platform close gestures) or one of the two gaps the provisional `@design-axioms/elements` layer fills (popover-to-modal focus handoff and `1px` overlay borders under Forced Colors). Try each tab beside the shortcut or browser default it improves on.

<div class="elements-proof-shell specimen-wide" data-axm="Stack" data-axm-attachment="related">
  <axm-choice class="elements-proof-rail">
    <fieldset class="surface-page text-high">
      <legend class="sr-only">Comparison scenario</legend>
      <div class="choice-track" data-wrap>
        <label><input type="radio" name="el-proof" value="focus" checked autocomplete="off" /><span>Light-dismiss focus</span></label>
        <label><input type="radio" name="el-proof" value="modal" autocomplete="off" /><span>Popover &rarr; Modal</span></label>
        <label><input type="radio" name="el-proof" value="dismiss" autocomplete="off" /><span>CloseRequest</span></label>
        <label><input type="radio" name="el-proof" value="regime" autocomplete="off" /><span>Overlay borders</span></label>
      </div>
    </fieldset>
  </axm-choice>
  <section class="elements-proof surface-page text-high border-decorative" id="elements-proof" aria-label="Compare two implementations">
    <div class="elements-proof-actions surface-workspace border-decorative" id="el-proof-pad" data-axm="Deck">
      <div class="elements-proof-pad" data-axm="Cluster" data-axm-attachment="related" data-axm-framing="framed" data-proof-pad="focus" data-axm-active="true">
        <span class="elements-proof-cue text-strong">On each side, open <strong>api actions</strong>, then click <strong>Filter services</strong>. Where can you type?</span>
        <div class="elements-proof-controls" data-axm="Cluster" data-axm-attachment="tight"></div>
      </div>
      <div class="elements-proof-pad" data-axm="Cluster" data-axm-attachment="related" data-axm-framing="framed" data-proof-pad="modal" data-axm-active="false" inert aria-hidden="true">
        <span class="elements-proof-cue text-strong">Open <strong>api actions</strong> &rarr; <strong>Rename service</strong> on each side. Press <strong>Esc</strong> or <strong>Cancel</strong>.</span>
        <div class="elements-proof-controls" data-axm="Cluster" data-axm-attachment="tight"></div>
      </div>
      <div class="elements-proof-pad" data-axm="Cluster" data-axm-attachment="related" data-axm-framing="framed" data-proof-pad="dismiss" data-axm-active="false" inert aria-hidden="true">
        <span class="elements-proof-cue text-strong">Send <strong>Android Back</strong> to both screens. Compare with <strong>Esc</strong>.</span>
        <div class="elements-proof-controls" data-axm="Cluster" data-axm-attachment="tight"></div>
      </div>
      <div class="elements-proof-pad" data-axm="Cluster" data-axm-attachment="related" data-axm-framing="framed" data-proof-pad="regime" data-axm-active="false" inert aria-hidden="true">
        <span class="elements-proof-cue text-strong">Toggle Forced Colors. Follow each menu edge past the workers row.</span>
        <div class="elements-proof-controls" data-axm="Cluster" data-axm-attachment="tight"></div>
      </div>
    </div>
    <div class="elements-proof-panels" data-axm="Deck">
      <axiomatic-layout data-proof-panel="focus" data-axm-active="true">
        <div class="elements-proof-grid" data-axm="Grid" data-axm-max-columns="2" data-axm-bands="3" data-axm-attachment="none">
          <article class="elements-proof-col border-decorative" data-axm="Stack" data-axm-attachment="related" aria-labelledby="pf-prob-title">
            <h3 id="pf-prob-title" data-axm-atom="container">Refocus on close</h3>
            <div class="elements-proof-stage surface-workspace border-decorative" data-axm-atom="container">
              <div class="elements-proof-row">
                <div class="elements-proof-service"><strong>api</strong><span class="text-subtle">Running &middot; port 4100</span></div>
                <button type="button" id="pf-prob-trigger" popovertarget="pf-prob-menu" class="action surface-action text-high border-interactive">api actions</button>
              </div>
              <input type="search" id="pf-prob-filter" class="elements-proof-input surface-page text-high border-interactive" placeholder="Filter services…" aria-label="Filter services (Refocus on close)" />
              <div id="pf-prob-menu" popover="auto" class="elements-proof-popover surface-card text-strong border-interactive">
                <p>Click <strong>Filter services…</strong></p>
              </div>
            </div>
            <div class="elements-proof-reading text-subtle" data-axm-atom="container" role="status" aria-atomic="true">
              <p id="pf-prob-caption">A close listener calls <code>trigger.focus()</code> after your click.</p>
              <p id="pf-prob-pin" hidden></p>
            </div>
          </article>
          <article class="elements-proof-col border-decorative" data-axm="Stack" data-axm-attachment="related" aria-labelledby="pf-sol-title">
            <h3 id="pf-sol-title" data-axm-atom="container">Native light-dismiss</h3>
            <div class="elements-proof-stage surface-workspace border-decorative" data-axm-atom="container">
              <div class="elements-proof-row">
                <div class="elements-proof-service"><strong>api</strong><span class="text-subtle">Running &middot; port 4100</span></div>
                <button type="button" id="pf-sol-trigger" popovertarget="pf-sol-menu" class="action surface-action text-high border-interactive">api actions</button>
              </div>
              <input type="search" id="pf-sol-filter" class="elements-proof-input surface-page text-high border-interactive" placeholder="Filter services…" aria-label="Filter services (Native light-dismiss)" />
              <div id="pf-sol-menu" popover="auto" class="elements-proof-popover surface-card text-strong border-interactive">
                <p>Click <strong>Filter services…</strong></p>
              </div>
            </div>
            <div class="elements-proof-reading text-subtle" data-axm-atom="container" role="status" aria-atomic="true">
              <p id="pf-sol-caption">With <code>popover="auto"</code>, the browser follows your click.</p>
              <p id="pf-sol-pin" hidden></p>
            </div>
          </article>
        </div>
      </axiomatic-layout>
      <axiomatic-layout data-proof-panel="modal" data-axm-active="false" inert aria-hidden="true">
        <div class="elements-proof-grid" data-axm="Grid" data-axm-max-columns="2" data-axm-bands="3" data-axm-attachment="none">
          <article class="elements-proof-col border-decorative" data-axm="Stack" data-axm-attachment="related" aria-labelledby="pm-prob-title">
            <h3 id="pm-prob-title" data-axm-atom="container">Browser default</h3>
            <div class="elements-proof-stage surface-workspace border-decorative" data-axm-atom="container">
              <div class="elements-proof-row">
                <div class="elements-proof-service"><strong>api</strong><span class="text-subtle">Running &middot; port 4100</span></div>
                <button type="button" id="pm-prob-trigger" popovertarget="pm-prob-menu" class="action surface-action text-high border-interactive">api actions</button>
              </div>
              <div class="elements-proof-log text-subtle border-decorative">GET /health &nbsp; 200 OK &nbsp; (4ms)</div>
              <div id="pm-prob-menu" popover="auto" class="elements-proof-popover surface-card text-strong border-interactive">
                <button type="button" command="show-modal" commandfor="pm-prob-dialog" class="action surface-action text-high border-interactive">Rename service</button>
              </div>
              <dialog id="pm-prob-dialog" closedby="closerequest" aria-labelledby="pm-prob-dialog-title" class="surface-card text-high border-interactive">
                <form method="dialog">
                  <h4 id="pm-prob-dialog-title">Rename api</h4>
                  <p class="text-subtle">Press <kbd class="inline-kbd surface-card text-high border-interactive">Esc</kbd> or choose Cancel to see where focus lands.</p>
                  <button type="button" command="request-close" commandfor="pm-prob-dialog" class="action surface-action text-high border-interactive">Cancel</button>
                </form>
              </dialog>
            </div>
            <div class="elements-proof-reading text-subtle" data-axm-atom="container" role="status" aria-atomic="true">
              <p id="pm-prob-caption">The dialog remembers what had focus. Opening it hides the Rename button.</p>
              <p id="pm-prob-pin" hidden></p>
            </div>
          </article>
          <article class="elements-proof-col border-decorative" data-axm="Stack" data-axm-attachment="related" aria-labelledby="pm-sol-title">
            <h3 id="pm-sol-title" data-axm-atom="container">Focus handoff</h3>
            <div class="elements-proof-stage surface-workspace border-decorative" data-axm-atom="container">
              <div class="elements-proof-row">
                <div class="elements-proof-service"><strong>api</strong><span class="text-subtle">Running &middot; port 4100</span></div>
                <button type="button" id="pm-sol-trigger" popovertarget="pm-sol-menu" class="action surface-action text-high border-interactive">api actions</button>
              </div>
              <div class="elements-proof-log text-subtle border-decorative">GET /health &nbsp; 200 OK &nbsp; (4ms)</div>
              <div id="pm-sol-menu" popover="auto" class="elements-proof-popover surface-card text-strong border-interactive">
                <button type="button" command="show-modal" commandfor="pm-sol-dialog" class="action surface-action text-high border-interactive">Rename service</button>
              </div>
              <dialog id="pm-sol-dialog" closedby="closerequest" aria-labelledby="pm-sol-dialog-title" class="surface-card text-high border-interactive">
                <form method="dialog">
                  <h4 id="pm-sol-dialog-title">Rename api</h4>
                  <p class="text-subtle">Press <kbd class="inline-kbd surface-card text-high border-interactive">Esc</kbd> or choose Cancel to see where focus lands.</p>
                  <button type="button" command="request-close" commandfor="pm-sol-dialog" class="action surface-action text-high border-interactive">Cancel</button>
                </form>
              </dialog>
            </div>
            <div class="elements-proof-reading text-subtle" data-axm-atom="container" role="status" aria-atomic="true">
              <p id="pm-sol-caption">Before the dialog opens, the handoff moves focus to the button that stays visible.</p>
              <p id="pm-sol-pin" hidden></p>
            </div>
          </article>
        </div>
      </axiomatic-layout>
      <axiomatic-layout data-proof-panel="dismiss" data-axm-active="false" inert aria-hidden="true">
        <div class="elements-proof-grid" data-axm="Grid" data-axm-max-columns="2" data-axm-bands="3" data-axm-attachment="none">
          <article class="elements-proof-col border-decorative" data-axm="Stack" data-axm-attachment="related" aria-labelledby="pd-prob-title">
            <h3 id="pd-prob-title" data-axm-atom="container">Listen for Escape</h3>
            <div class="elements-proof-stage surface-workspace border-decorative" data-axm-atom="container">
              <div class="elements-proof-monitor surface-page border-interactive" inert>
                <div class="elements-proof-display text-subtle border-decorative">
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><rect x="1.5" y="2.5" width="13" height="9" rx="1" /><path d="M5 14h6" /></svg>
                  Remote preview &middot; 01
                </div>
                <div class="elements-proof-screen">
                  <div class="elements-proof-service"><strong>api</strong><span>Running &middot; port 4100</span></div>
                  <div class="elements-proof-mock-dialog surface-card text-high border-interactive" id="pd-prob-dialog"><strong>Rename api</strong><span class="text-subtle">Service name: api</span></div>
                </div>
              </div>
            </div>
            <div class="elements-proof-reading text-subtle" data-axm-atom="container" role="status" aria-atomic="true">
              <p id="pd-prob-caption">The custom dialog waits for <code>event.key === "Escape"</code>.</p>
              <p id="pd-prob-pin" hidden></p>
            </div>
          </article>
          <article class="elements-proof-col border-decorative" data-axm="Stack" data-axm-attachment="related" aria-labelledby="pd-sol-title">
            <h3 id="pd-sol-title" data-axm-atom="container">Handle a close request</h3>
            <div class="elements-proof-stage surface-workspace border-decorative" data-axm-atom="container">
              <div class="elements-proof-monitor surface-page border-interactive" inert>
                <div class="elements-proof-display text-subtle border-decorative">
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><rect x="1.5" y="2.5" width="13" height="9" rx="1" /><path d="M5 14h6" /></svg>
                  Remote preview &middot; 02
                </div>
                <div class="elements-proof-screen">
                  <div class="elements-proof-service"><strong>api</strong><span>Running &middot; port 4100</span></div>
                  <div class="elements-proof-mock-dialog surface-card text-high border-interactive" id="pd-sol-dialog"><strong>Rename api</strong><span class="text-subtle">Service name: api</span></div>
                </div>
              </div>
            </div>
            <div class="elements-proof-reading text-subtle" data-axm-atom="container" role="status" aria-atomic="true">
              <p id="pd-sol-caption">A native <code>&lt;dialog&gt;</code> accepts a close request from the platform.</p>
              <p id="pd-sol-pin" hidden></p>
            </div>
          </article>
        </div>
      </axiomatic-layout>
      <axiomatic-layout data-proof-panel="regime" data-axm-active="false" inert aria-hidden="true">
        <div class="elements-proof-grid" data-axm="Grid" data-axm-max-columns="2" data-axm-bands="3" data-axm-attachment="none">
          <article class="elements-proof-col border-decorative" data-axm="Stack" data-axm-attachment="related" aria-labelledby="pr-prob-title">
            <h3 id="pr-prob-title" data-axm-atom="container">Shadow alone</h3>
            <div class="elements-proof-stage surface-workspace border-decorative" data-axm-atom="container">
              <div class="elements-proof-viewport surface-page" id="pr-prob-viewport">
                <div class="elements-proof-row">
                  <strong>api</strong>
                  <button type="button" id="pr-prob-toggle" aria-expanded="true" aria-controls="pr-prob-overlay" class="mini-btn surface-action text-high border-interactive">api actions</button>
                </div>
                <div class="elements-proof-service text-subtle border-decorative"><strong>workers</strong><span>4 queues</span></div>
                <div class="elements-proof-overlay-menu elements-proof-shadow-box surface-card text-high" id="pr-prob-overlay">
                  <span>View logs</span>
                  <span>Rename service</span>
                  <span>Download JSON</span>
                </div>
              </div>
            </div>
            <div class="elements-proof-reading text-subtle" data-axm-atom="container" role="status" aria-atomic="true">
              <p id="pr-prob-caption">The shadow separates menu commands from the services underneath.</p>
              <p id="pr-prob-pin" hidden></p>
            </div>
          </article>
          <article class="elements-proof-col border-decorative" data-axm="Stack" data-axm-attachment="related" aria-labelledby="pr-sol-title">
            <h3 id="pr-sol-title" data-axm-atom="container">Shadow and a 1px border</h3>
            <div class="elements-proof-stage surface-workspace border-decorative" data-axm-atom="container">
              <div class="elements-proof-viewport surface-page" id="pr-sol-viewport">
                <div class="elements-proof-row">
                  <strong>api</strong>
                  <button type="button" id="pr-sol-toggle" aria-expanded="true" aria-controls="pr-sol-overlay" class="mini-btn surface-action text-high border-interactive">api actions</button>
                </div>
                <div class="elements-proof-service text-subtle border-decorative"><strong>workers</strong><span>4 queues</span></div>
                <div class="elements-proof-overlay-menu elements-proof-bordered-box border-interactive surface-card text-high" id="pr-sol-overlay">
                  <span>View logs</span>
                  <span>Rename service</span>
                  <span>Download JSON</span>
                </div>
              </div>
            </div>
            <div class="elements-proof-reading text-subtle" data-axm-atom="container" role="status" aria-atomic="true">
              <p id="pr-sol-caption">A solid border marks the same edge in the system text color.</p>
              <p id="pr-sol-pin" hidden></p>
            </div>
          </article>
        </div>
      </axiomatic-layout>
    </div>
  </section>
</div>

## Try it in the service list

Each preset configures the live bench at the top so you can watch the same Baseline 2026 markup hold up across twenty rows, narrow viewport corners, and Forced Colors. Switch to **Structure** to see which elements belong to each row.

<ol class="elements-experiments specimen-wide border-decorative">
  <li class="elements-exp-row border-decorative">
    <span class="elements-exp-num text-subtlest" aria-hidden="true">01</span>
    <div class="elements-exp-body">
      <h3>Open actions, then click Filter services</h3>
      <p class="text-subtle">Native <code>popover="auto"</code> light-dismisses and leaves your cursor in the search input. Try typing as soon as the menu closes.</p>
    </div>
    <button type="button" data-preset="light-dismiss" class="elements-text-action text-high">Run &rarr;</button>
  </li>
  <li class="elements-exp-row border-decorative">
    <span class="elements-exp-num text-subtlest" aria-hidden="true">02</span>
    <div class="elements-exp-body">
      <h3>Open Rename from a popover, then press Escape</h3>
      <p class="text-subtle">Opening the dialog hides the Rename button. Where does focus land when you close the dialog? Enable the candidate <code>command="show-modal"</code> handoff and compare.</p>
    </div>
    <button type="button" data-preset="popover-modal" class="elements-text-action text-high">Run &rarr;</button>
  </li>
  <li class="elements-exp-row border-decorative">
    <span class="elements-exp-num text-subtlest" aria-hidden="true">03</span>
    <div class="elements-exp-body">
      <h3>Repeat twenty times</h3>
      <p class="text-subtle">Switch to 20 rows, scroll to row 17, toggle Text/JSON, and open its Actions popover. Row-prefixed IDs and implicit invoker anchors keep all 20 rows independent with zero per-row JS.</p>
    </div>
    <button type="button" data-preset="twenty-rows" class="elements-text-action text-high">Run &rarr;</button>
  </li>
  <li class="elements-exp-row border-decorative">
    <span class="elements-exp-num text-subtlest" aria-hidden="true">04</span>
    <div class="elements-exp-body">
      <h3>Narrow the viewport and pin to a corner</h3>
      <p class="text-subtle">Because the specimen runs in a resizable same-origin <code>&lt;iframe&gt;</code>, dragging to 340px moves the actual viewport edge so CSS Anchor Positioning <code>position-try-fallbacks</code> flips the popover automatically.</p>
    </div>
    <button type="button" data-preset="narrow-corner" class="elements-text-action text-high">Run &rarr;</button>
  </li>
  <li class="elements-exp-row border-decorative">
    <span class="elements-exp-num text-subtlest" aria-hidden="true">05</span>
    <div class="elements-exp-body">
      <h3>Take the colors away</h3>
      <p class="text-subtle">Activate Forced Colors Preview to inspect panel borders and focused + selected radio states, and compare the shadow-only overlay in <strong>Overlay borders</strong> above.</p>
    </div>
    <button type="button" data-preset="forced-colors" class="elements-text-action text-high">Run &rarr;</button>
  </li>
</ol>

## What the stylesheet did vs. what required JavaScript

<ul class="elements-prose-list">
  <li><strong>Pure HTML (zero CSS, zero JS):</strong> <code>&lt;input type="radio"&gt;</code> grouping and arrow keys, <code>popover="auto"</code> top-layer promotion and light-dismiss, <code>command="show-modal"</code> and <code>command="request-close"</code> on <code>&lt;dialog&gt;</code>, <code>closedby="closerequest"</code> draft protection, <code>autofocus</code>, and <code>&lt;search&gt;</code> landmark semantics. Open the <a href="/elements/specimen/no-script.html" target="_blank" rel="noopener">zero-script specimen</a> to verify directly.</li>
  <li><strong>Provisional <code>@layer axm.elements</code> CSS (<code>@scope</code>):</strong> Logical anchor positioning and flip fallbacks (with UA <code>inset: auto</code> reset and viewport bounds), default <code>1px solid var(--axm-border-interactive, CanvasText)</code> overlay borders, closed top-layer hiding (<code>[popover]:not(:popover-open)</code> and <code>dialog:not([popover]):not([open])</code>), full-box <code>&lt;axm-choice&gt;</code> radio hit targets, and Forced Colors state separation.</li>
  <li><strong>Candidate JavaScript (strictly opt-in for Experiment 2):</strong> The <code>command="show-modal"</code> listener gives focus to the visible row button before the dialog opens. The browser then restores focus there when the dialog closes.</li>
</ul>

<div class="editorial-colophon specimen-wide border-decorative text-subtle">
  <a href="https://github.com/design-axioms">Axiomatic on GitHub</a>
  <nav class="editorial-colophon-links" aria-label="Additional links">
    <a href="/index.html">Overview</a>
    <a href="/manifesto/index.html">Manifesto</a>
    <a href="/why/index.html">Field Guide</a>
    <a href="/architecture/index.html">Architecture</a>
    <a href="/api/index.html">API Reference</a>
    <a href="https://www.axioms.design/">Color v1 archive</a>
  </nav>
</div>
