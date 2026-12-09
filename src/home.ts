import { defineAxiomaticLayout } from "@design-axioms/layout";
import {
  auditSnapshot,
  buildAgentYaml,
} from "@design-axioms/interaction/auditor";
import {
  createReturnPolicy,
  installAdjust,
} from "@design-axioms/interaction/shims";
import { HIGHLIGHTED_SNIPPETS } from "./snippets.generated.ts";
import { initSiteTheme } from "./theme.ts";
import {
  enhanceTokenPills,
  renderHighlightedSnippet,
  renderHighlightedYaml,
  setRichText,
} from "./tokens.ts";

defineAxiomaticLayout();
const siteTheme = initSiteTheme();
enhanceTokenPills();

function req<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing #${id}`);
  return el as T;
}

const specimenStage = req<HTMLDivElement>("specimen-stage");
const lensOverlay = req<HTMLDivElement>("lens-overlay");
const lensLegend = req<HTMLDivElement>("lens-legend");
const lensLegendCopy = req<HTMLSpanElement>("lens-legend-copy");
const lensStatusReadout = req<HTMLSpanElement>("lens-status-readout");
const legendSwatch = req<HTMLSpanElement>("legend-swatch");
const darkToggleBtn = req<HTMLButtonElement>("specimen-dark-toggle");
const darkLabel = req<HTMLSpanElement>("specimen-dark-label");
const specimenThemeDot = req<HTMLSpanElement>("specimen-theme-dot");
const track = req<HTMLDivElement>("track");
const trackWidth = req<HTMLDivElement>("track-width");
const frame = req<HTMLDivElement>("frame");
const grip = req<HTMLButtonElement>("grip");
const widthInput = req<HTMLInputElement>("width-input");
const followBtn = req<HTMLButtonElement>("follow");
const openNotesBtn = req<HTMLButtonElement>("open-notes");
const notesDialog = req<HTMLDialogElement>("notes-dialog");
const liveStatus = req<HTMLParagraphElement>("live-status");
const treeDrawer = req<HTMLDivElement>("tree-drawer");
const treeSummary = req<HTMLSpanElement>("tree-summary");
const agentYamlPre = req<HTMLPreElement>("agent-yaml-pre");
const outerSwitcher = req<HTMLElement>("actions");
const innerSwitcher = req<HTMLElement>("secondary-actions");
const sessionLink = document.querySelector<HTMLAnchorElement>(
  '#actions a[href="#session"]',
)!;
const inspectButtons = [
  ...document.querySelectorAll<HTMLButtonElement>("[data-inspect]"),
];

// 1. Light dial synced with site-wide Theme controller
siteTheme.syncIndicator(specimenThemeDot);

function syncDarkButton() {
  const dark = siteTheme.isDark();
  darkToggleBtn.setAttribute("aria-pressed", String(dark));
  darkLabel.textContent = "Dark mode";
}

darkToggleBtn.addEventListener("click", () => {
  siteTheme.setScheme(siteTheme.isDark() ? "light" : "dark");
});
syncDarkButton();
const unsubTheme = siteTheme.subscribe(() => {
  syncDarkButton();
  scheduleProjection();
});

// 2. Stable-name Toggle (Interaction)
followBtn.addEventListener("click", () => {
  const next = followBtn.getAttribute("aria-pressed") !== "true";
  followBtn.setAttribute("aria-pressed", String(next));
  liveStatus.textContent = next
    ? "Following investigation."
    : "Stopped following investigation.";
  scheduleProjection();
});

// 3. Native modal <dialog> Notes + createReturnPolicy (Interaction)
// Modal dialogs render background inert (no outside light-dismiss), so explicit
// invoker return also covers macOS WebKit where clicking <button> did not focus it first.
const returnNotesFocus = createReturnPolicy([
  { kind: "invokerIfConnected", element: openNotesBtn },
  { kind: "element", element: sessionLink },
]);
openNotesBtn.addEventListener("click", () => notesDialog.showModal());
notesDialog.addEventListener("close", () => {
  returnNotesFocus();
  scheduleProjection();
});
window.addEventListener("hashchange", () => {
  if (notesDialog.open && !openNotesBtn.checkVisibility()) notesDialog.close();
  scheduleProjection();
});

// 4. Space dial: pointer-anchored floating grip + inline editable px field
const largest = 880;
let requested = largest;
let available = track.clientWidth || largest;
const upper = () => Math.min(largest, track.clientWidth || available);
const lower = () => Math.min(160, upper());
const clamp = (v: number) => Math.max(lower(), Math.min(v, upper()));
let actual = clamp(requested);

function syncFrameWidth(updateInput = true) {
  actual = clamp(requested);
  const whole = Math.round(actual);
  frame.style.setProperty("--card-width", `${actual}px`);
  widthInput.max = String(Math.round(upper()));
  widthInput.min = String(Math.round(lower()));
  if (updateInput && document.activeElement !== widthInput) {
    widthInput.value = String(whole);
  }
  syncGripY();
  scheduleProjection();
}

const adjust = installAdjust(grip, {
  min: lower,
  max: upper,
  endValue: largest,
  step: 8,
  coarseStep: 32,
  directionElement: frame,
  preserveFocusOnPointerDown: true,
  rafCoalesce: true,
  getValue: () => actual,
  formatValueText: (val) => `${val} pixels`,
  onChange: (next) => {
    requested = next;
    syncFrameWidth(true);
  },
});

// Track pointer Y on #grip so the visual grip bar stays pinned under the cursor
// even while the card grows/shrinks vertically as actions stack.
let activeGripPointer: number | null = null;
let lastGripClientY: number | null = null;
function syncGripY() {
  if (activeGripPointer === null || lastGripClientY === null) return;
  const rect = grip.getBoundingClientRect();
  if (rect.height <= 0) return;
  const relY = Math.max(
    18,
    Math.min(rect.height - 18, lastGripClientY - rect.top),
  );
  grip.style.setProperty("--grip-y", `${relY}px`);
}
grip.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return;
  activeGripPointer = event.pointerId;
  lastGripClientY = event.clientY;
  grip.dataset.dragging = "true";
  syncGripY();
});
grip.addEventListener("pointermove", (event) => {
  if (activeGripPointer !== event.pointerId) return;
  lastGripClientY = event.clientY;
  syncGripY();
});
const clearGripDrag = () => {
  activeGripPointer = null;
  lastGripClientY = null;
  delete grip.dataset.dragging;
  grip.style.removeProperty("--grip-y");
};
grip.addEventListener("pointerup", clearGripDrag);
grip.addEventListener("pointercancel", clearGripDrag);
grip.addEventListener("lostpointercapture", clearGripDrag);

// Editable numeric width input
widthInput.addEventListener("input", () => {
  if (Number.isFinite(widthInput.valueAsNumber)) {
    requested = widthInput.valueAsNumber;
    syncFrameWidth(false);
    adjust.refresh();
  }
});
widthInput.addEventListener("change", () => {
  if (Number.isFinite(widthInput.valueAsNumber)) {
    requested = widthInput.valueAsNumber;
  }
  syncFrameWidth(true);
  adjust.refresh();
});
widthInput.addEventListener("blur", () => {
  widthInput.value = String(Math.round(actual));
});
widthInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    widthInput.blur();
  }
});

const trackResize = new ResizeObserver(([entry]) => {
  const w = entry?.contentBoxSize[0]?.inlineSize;
  if (w !== undefined && w !== available) {
    available = w;
    syncFrameWidth(true);
    adjust.refresh();
  }
});
trackResize.observe(trackWidth);

const switcherAttrObserver = new MutationObserver(() => scheduleProjection());
switcherAttrObserver.observe(outerSwitcher, {
  attributes: true,
  attributeFilter: ["data-axm-arrangement"],
});
switcherAttrObserver.observe(innerSwitcher, {
  attributes: true,
  attributeFilter: ["data-axm-arrangement"],
});

syncFrameWidth(true);
adjust.refresh();

// 5. Unified Architectural Drafting Inspection Lens (Structure / Focus / Agent)
// Chips are positioned via CSS Anchor Positioning (position-area + position-try-fallbacks: flip-inline)
// so right-edge or crowded controls flip naturally inside their containing block without overlap.
type InspectMode = "normal" | "structure" | "focus" | "tree";
let inspectMode: InspectMode = "normal";
let projTimer = 0;

function setInspectMode(mode: InspectMode) {
  inspectMode = mode;
  for (const btn of inspectButtons) {
    btn.setAttribute("aria-pressed", String(btn.dataset.inspect === mode));
  }
  specimenStage.dataset.inspect = mode;
  scheduleProjection();
}

for (const btn of inspectButtons) {
  btn.addEventListener("click", () => {
    const mode = btn.dataset.inspect as InspectMode | undefined;
    if (mode) setInspectMode(mode);
  });
}

function switcherDirection(el: HTMLElement): "row" | "column" {
  const attr = el.getAttribute("data-axm-arrangement");
  if (attr === "column" || attr === "row") return attr;
  return getComputedStyle(el).flexDirection === "column" ? "column" : "row";
}

function appendGapBands(
  overlay: HTMLElement,
  overlayRect: DOMRect,
  container: HTMLElement,
  children: HTMLElement[],
  dir: "row" | "column",
) {
  for (let i = 1; i < children.length; i++) {
    const prev = children[i - 1]!.getBoundingClientRect();
    const curr = children[i]!.getBoundingClientRect();
    const band = document.createElement("div");
    band.className = "draft-gap";

    if (dir === "row") {
      const gapW = curr.left - prev.right;
      if (gapW <= 1) continue;
      const top = Math.min(prev.top, curr.top);
      const bottom = Math.max(prev.bottom, curr.bottom);
      band.style.left = `${prev.right - overlayRect.left}px`;
      band.style.top = `${top - overlayRect.top}px`;
      band.style.width = `${gapW}px`;
      band.style.height = `${Math.max(4, bottom - top)}px`;
    } else {
      const gapH = curr.top - prev.bottom;
      if (gapH <= 1) continue;
      const parentRect = container.getBoundingClientRect();
      band.style.left = `${parentRect.left - overlayRect.left}px`;
      band.style.top = `${prev.bottom - overlayRect.top}px`;
      band.style.width = `${parentRect.width}px`;
      band.style.height = `${gapH}px`;
    }
    overlay.append(band);
  }
}

function scheduleProjection() {
  if (projTimer) cancelAnimationFrame(projTimer);
  projTimer = requestAnimationFrame(renderProjection);
}

function renderProjection() {
  projTimer = 0;
  lensOverlay.replaceChildren();
  lensLegend.hidden = inspectMode === "normal" || inspectMode === "tree";
  treeDrawer.hidden = inspectMode !== "tree";

  if (inspectMode === "normal") return;

  if (inspectMode === "structure") {
    const outerDir = switcherDirection(outerSwitcher);
    const innerDir = switcherDirection(innerSwitcher);

    // Update legend text BEFORE measuring rects so stage geometry is already settled.
    legendSwatch.className = "legend-hatch";
    setRichText(
      lensLegendCopy,
      "Hatched bands show `Switcher` gaps; dashed outlines mark nested groups. Hover to trace markup.",
    );
    lensStatusReadout.textContent = `outer: ${outerDir === "row" ? "one row" : "one column"} \u00b7 inner: ${innerDir === "row" ? "one row" : "one column"}`;

    const overlayRect = lensOverlay.getBoundingClientRect();

    for (const [idx, [el, label, place]] of [
      [outerSwitcher, `Outer Switcher (${outerDir})`, "above-start"],
      [innerSwitcher, `Inner Switcher (${innerDir})`, "below-end"],
    ].entries() as IterableIterator<
      [number, readonly [HTMLElement, string, string]]
    >) {
      const r = el.getBoundingClientRect();
      const anchor = `--draft-group-${idx}`;
      const box = document.createElement("div");
      box.className =
        el === outerSwitcher
          ? "draft-group draft-group-outer"
          : "draft-group draft-group-inner";
      box.style.left = `${r.left - overlayRect.left - 4}px`;
      box.style.top = `${r.top - overlayRect.top - 4}px`;
      box.style.width = `${r.width + 8}px`;
      box.style.height = `${r.height + 8}px`;
      box.style.setProperty("anchor-name", anchor);

      const cap = document.createElement("span");
      cap.className = "draft-chip surface-card text-high border-interactive";
      cap.dataset.anchorPlace = place;
      cap.style.setProperty("position-anchor", anchor);
      cap.textContent = label;
      lensOverlay.append(box, cap);
    }

    const outerChildren = [...outerSwitcher.children].filter(
      (c): c is HTMLElement => c instanceof HTMLElement,
    );
    const innerChildren = [...innerSwitcher.children].filter(
      (c): c is HTMLElement => c instanceof HTMLElement,
    );
    appendGapBands(
      lensOverlay,
      overlayRect,
      outerSwitcher,
      outerChildren,
      outerDir,
    );
    appendGapBands(
      lensOverlay,
      overlayRect,
      innerSwitcher,
      innerChildren,
      innerDir,
    );
    return;
  }

  if (inspectMode === "focus") {
    // Populate legend text BEFORE auditing/measuring so legend height never shifts boxes.
    legendSwatch.className = "legend-focus-frame";
    lensLegendCopy.textContent =
      "Dashed frames show focus stops and target boxes read directly from the DOM.";
    lensStatusReadout.textContent = "Measuring focus stops\u2026";

    const audit = auditSnapshot(specimenStage);
    const i9 = audit.results.find((r) => r.id === "I9");
    lensStatusReadout.textContent = `${audit.kernel.stops.length} focus stops \u00b7 target spacing (I9): ${i9?.status.toUpperCase() ?? "PASS"}`;

    const overlayRect = lensOverlay.getBoundingClientRect();
    const frameRect = frame.getBoundingClientRect();
    // Scope chips inside the card width so right-aligned controls naturally flip
    // inline-start via CSS position-try-fallbacks instead of crossing #grip.
    const cardBounds = document.createElement("div");
    cardBounds.className = "draft-bounds";
    cardBounds.style.left = `${frameRect.left - overlayRect.left}px`;
    cardBounds.style.top = "0";
    cardBounds.style.width = `${frameRect.width}px`;
    cardBounds.style.height = "100%";
    lensOverlay.append(cardBounds);
    const cardBoundsRect = cardBounds.getBoundingClientRect();

    audit.kernel.stops.forEach((stop, idx) => {
      const anchor = `--draft-stop-${idx}`;
      const isOutsideCard = stop.role === "slider";
      const host = isOutsideCard ? lensOverlay : cardBounds;
      const refRect = isOutsideCard ? overlayRect : cardBoundsRect;

      const box = document.createElement("div");
      box.className = stop.sequentiallyFocusable
        ? "draft-focus-box"
        : "draft-focus-box draft-focus-secondary";
      box.style.left = `${stop.rect.left - refRect.left}px`;
      box.style.top = `${stop.rect.top - refRect.top}px`;
      box.style.width = `${stop.rect.width}px`;
      box.style.height = `${stop.rect.height}px`;
      box.style.setProperty("anchor-name", anchor);

      const tag = document.createElement("span");
      tag.className = "draft-chip surface-card text-high border-interactive";
      tag.dataset.anchorPlace =
        stop.role === "spinbutton"
          ? "inline-start"
          : stop.role === "slider"
            ? "below-end"
            : "above-start";
      tag.style.setProperty("position-anchor", anchor);
      tag.textContent = `${idx + 1} \u00b7 ${stop.role}`;

      host.append(box, tag);
    });
  } else if (inspectMode === "tree") {
    const audit = auditSnapshot(specimenStage);
    const { yaml } = buildAgentYaml(specimenStage);
    renderHighlightedYaml(agentYamlPre, yaml);
    const sw = audit.switchStats;
    treeSummary.textContent = `${audit.kernel.stops.length} focusable controls \u00b7 ${sw.groupCount} named landmark region${sw.groupCount === 1 ? "" : "s"}`;
  }
}

window.addEventListener("resize", scheduleProjection);

// 6. Authored markup showcase with build-time Shiki syntax highlighting + token pills
const TAB_SNIPPET_MAP: Record<string, string> = {
  html: "home-html",
  interaction: "home-interaction",
  audit: "home-audit",
};

const authoredCodePre = req<HTMLPreElement>("authored-code-pre");
const authoredInstallNote = req<HTMLParagraphElement>("authored-install-note");
const codeTabBtns = [
  ...document.querySelectorAll<HTMLButtonElement>("[data-code-tab]"),
];
let activeCodeTab = "html";

function selectCodeTab(key: string) {
  activeCodeTab = key;
  const snippetId = TAB_SNIPPET_MAP[key] ?? "home-html";
  const snippet = HIGHLIGHTED_SNIPPETS[snippetId];
  if (snippet) {
    renderHighlightedSnippet(authoredCodePre, snippet);
    setRichText(authoredInstallNote, snippet.install ?? "");
  }
  for (const btn of codeTabBtns) {
    btn.setAttribute("aria-pressed", String(btn.dataset.codeTab === key));
  }
}

for (const btn of codeTabBtns) {
  btn.addEventListener("click", () => {
    if (btn.dataset.codeTab) selectCodeTab(btn.dataset.codeTab);
  });
}
selectCodeTab("html");

// Linked source highlighting (inspired by Layout guide's highlightSource)
function highlightSourceRef(ref: string | null) {
  if (activeCodeTab !== "html") return;
  for (const line of authoredCodePre.querySelectorAll<HTMLElement>(
    ".code-line",
  )) {
    const match = Boolean(ref && line.dataset.sourceTarget === ref);
    line.dataset.sourceHighlight = String(match);
  }
}

const card = req<HTMLElement>("investigation-card");
card.addEventListener("pointerover", (e) => {
  const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
    "[data-source-ref]",
  );
  highlightSourceRef(target?.dataset.sourceRef ?? null);
});
card.addEventListener("pointerleave", () => highlightSourceRef(null));
card.addEventListener("focusin", (e) => {
  const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
    "[data-source-ref]",
  );
  highlightSourceRef(target?.dataset.sourceRef ?? null);
});
card.addEventListener("focusout", () => highlightSourceRef(null));

window.addEventListener("pagehide", (event) => {
  if (event.persisted) return;
  unsubTheme();
  switcherAttrObserver.disconnect();
  trackResize.disconnect();
  adjust.dispose();
  siteTheme.dispose();
});
