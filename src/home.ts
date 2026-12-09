import { defineAxiomaticLayout } from "@design-axioms/layout";
import {
  auditSnapshot,
  buildAgentYaml,
} from "@design-axioms/interaction/auditor";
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
const track = req<HTMLDivElement>("track");
const trackWidth = req<HTMLDivElement>("track-width");
const frame = req<HTMLDivElement>("frame");
const grip = req<HTMLInputElement>("grip");
const widthInput = req<HTMLInputElement>("width-input");
const followBtn = req<HTMLButtonElement>("follow");
const openNotesBtn = req<HTMLButtonElement>("open-notes");
const notesDialog = req<HTMLDialogElement>("notes-dialog");
const treeDrawer = req<HTMLDivElement>("tree-drawer");
const treeSummary = req<HTMLSpanElement>("tree-summary");
const agentYamlPre = req<HTMLPreElement>("agent-yaml-pre");
const outerSwitcher = req<HTMLElement>("actions");
const innerSwitcher = req<HTMLElement>("secondary-actions");
const sessionLink = document.querySelector<HTMLAnchorElement>(
  '#actions a[href="#session"]',
)!;
const inspectRadios = [
  ...document.querySelectorAll<HTMLInputElement>('input[name="inspect-lens"]'),
];

// 1. Dark mode toggle synced with site-wide Theme controller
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

// 2. Stable-name Toggle (aria-pressed IS the AT announcement — no redundant live region)
followBtn.addEventListener("click", () => {
  const next = followBtn.getAttribute("aria-pressed") !== "true";
  followBtn.setAttribute("aria-pressed", String(next));
  scheduleProjection();
});

// 3. Native modal <dialog> Notes: focus button before showModal so macOS WebKit
// records #open-notes natively; only intervene when back-navigation hides #session.
openNotesBtn.addEventListener("click", () => {
  openNotesBtn.focus({ preventScroll: true });
  notesDialog.showModal();
});
notesDialog.addEventListener("close", () => {
  scheduleProjection();
});
window.addEventListener("hashchange", () => {
  if (notesDialog.open && !openNotesBtn.checkVisibility()) {
    notesDialog.close();
    sessionLink.focus({ preventScroll: true });
  }
  scheduleProjection();
});

// 4. Space dial: native <input type="range" id="grip"> + inline editable px field.
// Native keyboard (Arrows / Home / End / PageUp / PageDown) and screen-reader swipe
// adjustment stay 100% native on <input type="range">. Pointer dragging along the
// narrow vertical right-edge handle translates horizontal delta into width changes
// (deliberately overriding single-click track jump while keeping vertical touch scroll).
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
  const minStr = String(Math.round(lower()));
  const maxStr = String(Math.round(upper()));
  widthInput.min = minStr;
  widthInput.max = maxStr;
  grip.min = minStr;
  grip.max = maxStr;
  grip.value = String(whole);
  if (updateInput && document.activeElement !== widthInput) {
    widthInput.value = String(whole);
  }
  syncGripY();
  scheduleProjection();
}

// Native range keyboard / AT input
grip.addEventListener("input", () => {
  const val = grip.valueAsNumber;
  if (Number.isFinite(val)) {
    requested = val;
    syncFrameWidth(true);
  }
});

// Shift + Arrow coarse stepping on native range (optional ergonomic boost)
grip.addEventListener("keydown", (event) => {
  if (!event.shiftKey) return;
  const dir = getComputedStyle(frame).direction === "rtl" ? -1 : 1;
  if (event.key === "ArrowRight" || event.key === "ArrowUp") {
    event.preventDefault();
    requested = clamp(actual + 32 * (event.key === "ArrowRight" ? dir : 1));
    syncFrameWidth(true);
  } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
    event.preventDefault();
    requested = clamp(actual - 32 * (event.key === "ArrowLeft" ? dir : 1));
    syncFrameWidth(true);
  }
});

// Relative horizontal pointer drag along the floating right-edge grip handle
let activeGripPointer: number | null = null;
let dragStartX = 0;
let dragStartWidth = actual;
let lastGripClientY: number | null = null;
let dragRaf = 0;
let pendingWidth: number | null = null;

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

function flushDragWidth() {
  dragRaf = 0;
  if (pendingWidth === null) return;
  requested = clamp(pendingWidth);
  pendingWidth = null;
  syncFrameWidth(true);
}

grip.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return;
  // Preserve current document focus while pointer-dragging the edge handle
  event.preventDefault();
  activeGripPointer = event.pointerId;
  dragStartX = event.clientX;
  dragStartWidth = actual;
  lastGripClientY = event.clientY;
  grip.dataset.dragging = "true";
  try {
    grip.setPointerCapture(event.pointerId);
  } catch {
    // Ignore synthetic PointerEvents without active pointer capture
  }
  syncGripY();
});

grip.addEventListener("pointermove", (event) => {
  if (activeGripPointer !== event.pointerId) return;
  lastGripClientY = event.clientY;
  const rtlSign = getComputedStyle(frame).direction === "rtl" ? -1 : 1;
  pendingWidth = dragStartWidth + (event.clientX - dragStartX) * rtlSign;
  if (!dragRaf) {
    dragRaf = requestAnimationFrame(flushDragWidth);
  }
  syncGripY();
});

const clearGripDrag = (event: PointerEvent) => {
  if (activeGripPointer !== event.pointerId) return;
  if (dragRaf) {
    cancelAnimationFrame(dragRaf);
    dragRaf = 0;
  }
  if (event.type === "pointerup" && pendingWidth !== null) {
    requested = clamp(pendingWidth);
    syncFrameWidth(true);
  }
  pendingWidth = null;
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
  }
});
widthInput.addEventListener("change", () => {
  if (Number.isFinite(widthInput.valueAsNumber)) {
    requested = widthInput.valueAsNumber;
  }
  syncFrameWidth(true);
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

// 5. Unified Architectural Drafting Inspection Lens (native radio group)
type InspectMode = "normal" | "structure" | "focus" | "tree";
let inspectMode: InspectMode = "normal";
let projTimer = 0;

function setInspectMode(mode: InspectMode) {
  inspectMode = mode;
  for (const radio of inspectRadios) {
    radio.checked = radio.value === mode;
  }
  specimenStage.dataset.inspect = mode;
  scheduleProjection();
}

for (const radio of inspectRadios) {
  radio.addEventListener("change", () => {
    if (radio.checked) setInspectMode(radio.value as InspectMode);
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

function readAuditStops(audit: ReturnType<typeof auditSnapshot>) {
  const anyAudit = audit as unknown as {
    surface?: { stops: typeof audit.kernel.stops };
    kernel?: { stops: typeof audit.kernel.stops };
  };
  return anyAudit.surface?.stops ?? anyAudit.kernel?.stops ?? [];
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
    legendSwatch.className = "legend-focus-frame";
    lensLegendCopy.textContent =
      "Dashed frames show focus stops and target boxes read directly from the DOM.";
    lensStatusReadout.textContent = "Measuring focus stops\u2026";

    const audit = auditSnapshot(specimenStage);
    const stops = readAuditStops(audit);
    const targetRule = audit.results.find(
      (r) =>
        (r.id as string) === "target-size-minimum" || (r.id as string) === "I9",
    );
    lensStatusReadout.textContent = `${stops.length} focus stops \u00b7 target spacing: ${targetRule?.status.toUpperCase() ?? "PASS"}`;

    const overlayRect = lensOverlay.getBoundingClientRect();
    const frameRect = frame.getBoundingClientRect();
    const cardBounds = document.createElement("div");
    cardBounds.className = "draft-bounds";
    cardBounds.style.left = `${frameRect.left - overlayRect.left}px`;
    cardBounds.style.top = "0";
    cardBounds.style.width = `${frameRect.width}px`;
    cardBounds.style.height = "100%";
    lensOverlay.append(cardBounds);
    const cardBoundsRect = cardBounds.getBoundingClientRect();

    stops.forEach((stop, idx) => {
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
    const stops = readAuditStops(audit);
    const { yaml } = buildAgentYaml(specimenStage);
    renderHighlightedYaml(agentYamlPre, yaml);
    const sw = audit.switchStats;
    treeSummary.textContent = `${stops.length} focusable controls \u00b7 ${sw.groupCount} named landmark region${sw.groupCount === 1 ? "" : "s"}`;
  }
}

window.addEventListener("resize", scheduleProjection);

// 6. Authored markup showcase (native radio switcher)
const TAB_SNIPPET_MAP: Record<string, string> = {
  html: "home-html",
  interaction: "home-interaction",
  audit: "home-audit",
};

const authoredCodePre = req<HTMLPreElement>("authored-code-pre");
const authoredInstallNote = req<HTMLParagraphElement>("authored-install-note");
const codeRadios = [
  ...document.querySelectorAll<HTMLInputElement>('input[name="code-view"]'),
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
  for (const radio of codeRadios) {
    radio.checked = radio.value === key;
  }
}

for (const radio of codeRadios) {
  radio.addEventListener("change", () => {
    if (radio.checked) selectCodeTab(radio.value);
  });
}
selectCodeTab("html");

// Sync radios cleanly on bfcache restoration
window.addEventListener("pageshow", () => {
  const checkedInspect = inspectRadios.find((r) => r.checked);
  if (checkedInspect) setInspectMode(checkedInspect.value as InspectMode);
  const checkedCode = codeRadios.find((r) => r.checked);
  if (checkedCode) selectCodeTab(checkedCode.value);
});

// Linked source highlighting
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
  siteTheme.dispose();
});
