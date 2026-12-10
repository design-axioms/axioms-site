import {
  contrastForPair,
  formatOklchHex,
  parseKeyColor,
} from "@design-axioms/color/browser";
import { defineAxiomaticLayout } from "@design-axioms/layout";
import {
  auditSnapshot,
  buildAgentYaml,
} from "@design-axioms/interaction/auditor";
import { HIGHLIGHTED_SNIPPETS } from "./snippets.generated.ts";
import { initSiteTheme } from "./theme.ts";
import {
  enhanceTokenPills,
  renderApcaBadge,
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

function readAuditStops(audit: ReturnType<typeof auditSnapshot>) {
  const anyAudit = audit as unknown as {
    surface?: { stops: typeof audit.kernel.stops };
    kernel?: { stops: typeof audit.kernel.stops };
  };
  return anyAudit.surface?.stops ?? anyAudit.kernel?.stops ?? [];
}

const disposables: Array<() => void> = [];

// ============================================================================
// Proof 1: Color — monochrome parity on Light/Dark + live Brand hue on Brand panel
// ============================================================================
type SurfaceChoice = "light" | "dark" | "tinted";
let surfaceChoice: SurfaceChoice = "light";

const surfaceRadios = [
  ...document.querySelectorAll<HTMLInputElement>(
    'input[name="why-color-surface"]',
  ),
];
const fixedCard = req<HTMLDivElement>("fixed-token-card");
const hexApcaBadge = req<HTMLSpanElement>("hex-apca-badge");
const axmApcaBadge = req<HTMLSpanElement>("axm-apca-badge");
const axmShell = req<HTMLDivElement>("why-axm-color-shell");
const axmActionBtn = req<HTMLButtonElement>("why-axm-action-btn");
const brandSliderWrap = req<HTMLDivElement>("why-brand-slider-wrap");
const brandHueSlider = req<HTMLInputElement>("why-brand-hue-slider");
const brandHueVal = req<HTMLSpanElement>("why-brand-hue-val");

function applyBrandHue(hue: number) {
  const parsed = parseKeyColor(siteTheme.getState().brandHex) ?? {
    hue: 288,
    chroma: 0.18,
  };
  const chroma = parsed.chroma < 0.02 ? 0.16 : parsed.chroma;
  siteTheme.setKeyColor("brand", formatOklchHex(0.6, chroma, hue));
}

brandHueSlider.addEventListener("input", () => {
  applyBrandHue(Number(brandHueSlider.value));
});

const FIXED_TEXT_L = 0.446;
const FIXED_SURFACE_L: Record<SurfaceChoice, { l: number; note: string }> = {
  light: { l: 0.967, note: "passes in light" },
  dark: { l: 0.21, note: "fails on dark" },
  tinted: { l: 0.32, note: "fails on brand" },
};

function syncColorProof() {
  for (const radio of surfaceRadios) {
    radio.checked = radio.value === surfaceChoice;
  }
  fixedCard.dataset.surface = surfaceChoice;

  const st = siteTheme.getState();
  const parsedBrand = parseKeyColor(st.brandHex) ?? { hue: 288, chroma: 0.18 };
  const isTinted = surfaceChoice === "tinted";

  brandSliderWrap.hidden = !isTinted;
  const displayChroma = parsedBrand.chroma > 0.005 ? parsedBrand.chroma : 0.16;
  brandHueSlider.value = String(Math.round(parsedBrand.hue));
  brandHueSlider.style.setProperty("--hue", String(parsedBrand.hue));
  brandHueSlider.style.setProperty("--chroma", String(displayChroma));
  brandHueVal.textContent = `${Math.round(parsedBrand.hue)}\u00b0`;

  if (isTinted) {
    const c = Math.min(
      0.14,
      parsedBrand.chroma > 0.005 ? parsedBrand.chroma * 0.72 : 0.08,
    );
    fixedCard.style.background = `oklch(0.32 ${c.toFixed(3)} ${parsedBrand.hue.toFixed(1)})`;
    fixedCard.style.borderColor = `oklch(0.44 ${c.toFixed(3)} ${parsedBrand.hue.toFixed(1)})`;
  } else {
    fixedCard.style.background = "";
    fixedCard.style.borderColor = "";
  }

  const fixedSpec = FIXED_SURFACE_L[surfaceChoice];
  const fixedLc = contrastForPair(FIXED_TEXT_L, fixedSpec.l);
  renderApcaBadge(hexApcaBadge, fixedLc, {
    target: 75,
    label: fixedSpec.note,
  });

  const isHc = st.regime === "hc";
  const solvedMode = surfaceChoice === "light" ? "light" : "dark";
  axmShell.style.colorScheme = solvedMode;
  axmShell.classList.toggle("hue-brand", isTinted);
  axmActionBtn.classList.toggle("surface-action", isTinted);
  axmActionBtn.classList.toggle("surface-workspace", !isTinted);

  const solved = siteTheme.getSolvedOutput();
  const modeBucket = solvedMode === "light" ? solved.light : solved.dark;
  const cardSurface = modeBucket.surfaces.find((s) => s.slug === "card");
  if (cardSurface) {
    const bgL =
      isHc && cardSurface.lightnessHighContrast !== undefined
        ? cardSurface.lightnessHighContrast
        : cardSurface.lightness;
    const fgL =
      isHc && cardSurface.textValuesHighContrast
        ? cardSurface.textValuesHighContrast.high
        : cardSurface.textValues.high;
    const solvedLc = contrastForPair(fgL, bgL);
    const modeTag = isTinted ? "brand" : solvedMode;
    renderApcaBadge(axmApcaBadge, solvedLc, {
      target: 75,
      label: isHc ? `solved (${modeTag}, HC)` : `solved (${modeTag})`,
      status: solvedLc >= 75 ? "met" : "close",
    });
  }
}

for (const radio of surfaceRadios) {
  radio.addEventListener("change", () => {
    if (radio.checked) {
      surfaceChoice = radio.value as SurfaceChoice;
      syncColorProof();
    }
  });
}

// Compact Swatch-Pair Explorer
const SWATCH_STEPS: ReadonlyArray<{
  readonly label: string;
  readonly l: number;
}> = [
  { label: "50", l: 0.975 },
  { label: "100", l: 0.92 },
  { label: "200", l: 0.84 },
  { label: "400", l: 0.65 },
  { label: "600", l: 0.45 },
  { label: "800", l: 0.26 },
  { label: "950", l: 0.12 },
];

const bgStrip = req<HTMLDivElement>("swatch-bg-strip");
const fgStrip = req<HTMLDivElement>("swatch-fg-strip");
const swatchPreview = req<HTMLDivElement>("swatch-preview");
const swatchPreviewMeta = req<HTMLSpanElement>("swatch-preview-meta");
const swatchApcaBadge = req<HTMLSpanElement>("swatch-apca-badge");

let selectedBgIdx = 0;
let selectedFgIdx = 6;

function swatchCss(l: number, tinted: boolean): string {
  if (!tinted) return `oklch(${l.toFixed(3)} 0 0)`;
  const brand = parseKeyColor(siteTheme.getState().brandHex) ?? {
    hue: 288,
    chroma: 0.18,
  };
  const taper = 1 - Math.abs(2 * l - 1);
  const c = Math.min(0.18, brand.chroma) * taper;
  return `oklch(${l.toFixed(3)} ${c.toFixed(3)} ${brand.hue.toFixed(1)})`;
}

const bgSwatchBtns: HTMLButtonElement[] = [];
const fgSwatchBtns: HTMLButtonElement[] = [];

SWATCH_STEPS.forEach((step, idx) => {
  const bgBtn = document.createElement("button");
  bgBtn.type = "button";
  bgBtn.className = "swatch-chip";
  bgBtn.setAttribute(
    "aria-label",
    `Background step ${step.label}, lightness ${Math.round(step.l * 100)}%`,
  );
  bgBtn.title = `Background ${step.label} (L=${step.l.toFixed(2)})`;
  bgBtn.addEventListener("click", () => {
    selectedBgIdx = idx;
    renderSwatchExplorer();
  });
  bgSwatchBtns.push(bgBtn);
  bgStrip.append(bgBtn);

  const fgBtn = document.createElement("button");
  fgBtn.type = "button";
  fgBtn.className = "swatch-chip";
  fgBtn.setAttribute(
    "aria-label",
    `Foreground step ${step.label}, lightness ${Math.round(step.l * 100)}%`,
  );
  fgBtn.title = `Foreground ${step.label} (L=${step.l.toFixed(2)})`;
  fgBtn.addEventListener("click", () => {
    selectedFgIdx = idx;
    renderSwatchExplorer();
  });
  fgSwatchBtns.push(fgBtn);
  fgStrip.append(fgBtn);
});

function renderSwatchExplorer() {
  SWATCH_STEPS.forEach((step, idx) => {
    const bgBtn = bgSwatchBtns[idx]!;
    bgBtn.style.background = swatchCss(step.l, true);
    bgBtn.setAttribute("aria-pressed", String(idx === selectedBgIdx));

    const fgBtn = fgSwatchBtns[idx]!;
    fgBtn.style.background = swatchCss(step.l, false);
    fgBtn.setAttribute("aria-pressed", String(idx === selectedFgIdx));
  });

  const bgStep = SWATCH_STEPS[selectedBgIdx]!;
  const fgStep = SWATCH_STEPS[selectedFgIdx]!;
  const lc = contrastForPair(fgStep.l, bgStep.l);

  swatchPreview.style.background = swatchCss(bgStep.l, true);
  swatchPreview.style.color = swatchCss(fgStep.l, false);
  swatchPreviewMeta.textContent = `Brand ${bgStep.label} (L=${bgStep.l.toFixed(2)}) + Text ${fgStep.label} (L=${fgStep.l.toFixed(2)})`;
  renderApcaBadge(swatchApcaBadge, lc, {
    target: 75,
    label:
      lc >= 75
        ? "body legible"
        : lc >= 60
          ? "large text only"
          : "fails body target",
  });
}

syncColorProof();
renderSwatchExplorer();
disposables.push(
  siteTheme.subscribe(() => {
    syncColorProof();
    renderSwatchExplorer();
  }),
);

// ============================================================================
// Proof 2: Layout — full-width stacked @media vs Nested Switcher + drafting hatch
// ============================================================================
const widthInput = req<HTMLInputElement>("why-layout-width");
const widthNumInput = req<HTMLInputElement>("why-layout-width-num");
const structureToggle = req<HTMLButtonElement>("why-structure-toggle");
const bpBox = req<HTMLDivElement>("bp-demo-box");
const swBox = req<HTMLDivElement>("sw-demo-box");
const outerSw = req<HTMLElement>("why-outer-switcher");
const innerSw = req<HTMLElement>("why-inner-switcher");
const swBadge = req<HTMLSpanElement>("sw-arrangement-badge");
const swOverlay = req<HTMLDivElement>("why-sw-overlay");

let showWhyStructure = true;

function swDirection(el: HTMLElement): "row" | "column" {
  const attr = el.getAttribute("data-axm-arrangement");
  if (attr === "column" || attr === "row") return attr;
  return getComputedStyle(el).flexDirection === "column" ? "column" : "row";
}

function drawWhyStructure() {
  swOverlay.replaceChildren();
  if (!showWhyStructure) return;

  const overlayRect = swOverlay.getBoundingClientRect();
  for (const container of [outerSw, innerSw]) {
    const dir = swDirection(container);
    const children = [...container.children].filter(
      (c): c is HTMLElement => c instanceof HTMLElement,
    );
    const r = container.getBoundingClientRect();
    const outline = document.createElement("div");
    outline.className =
      container === outerSw
        ? "draft-group draft-group-outer"
        : "draft-group draft-group-inner";
    outline.style.left = `${r.left - overlayRect.left - 3}px`;
    outline.style.top = `${r.top - overlayRect.top - 3}px`;
    outline.style.width = `${r.width + 6}px`;
    outline.style.height = `${r.height + 6}px`;
    swOverlay.append(outline);

    for (let i = 1; i < children.length; i++) {
      const prev = children[i - 1]!.getBoundingClientRect();
      const curr = children[i]!.getBoundingClientRect();
      const band = document.createElement("div");
      band.className = "draft-gap";
      if (dir === "row") {
        const w = curr.left - prev.right;
        if (w <= 1) continue;
        band.style.left = `${prev.right - overlayRect.left}px`;
        band.style.top = `${Math.min(prev.top, curr.top) - overlayRect.top}px`;
        band.style.width = `${w}px`;
        band.style.height = `${Math.max(4, Math.max(prev.bottom, curr.bottom) - Math.min(prev.top, curr.top))}px`;
      } else {
        const h = curr.top - prev.bottom;
        if (h <= 1) continue;
        band.style.left = `${r.left - overlayRect.left}px`;
        band.style.top = `${prev.bottom - overlayRect.top}px`;
        band.style.width = `${r.width}px`;
        band.style.height = `${h}px`;
      }
      swOverlay.append(band);
    }
  }
}

function updateSwitcherBadge() {
  const outerDir = swDirection(outerSw);
  const innerDir = swDirection(innerSw);
  swBadge.textContent = `outer: ${outerDir} \u00b7 inner: ${innerDir}`;
  requestAnimationFrame(drawWhyStructure);
}

const swAttrObserver = new MutationObserver(updateSwitcherBadge);
swAttrObserver.observe(outerSw, {
  attributes: true,
  attributeFilter: ["data-axm-arrangement"],
});
swAttrObserver.observe(innerSw, {
  attributes: true,
  attributeFilter: ["data-axm-arrangement"],
});
disposables.push(() => swAttrObserver.disconnect());

function applyWhyWidth(rawPx: number, syncNum = true) {
  const px = Math.max(230, Math.min(760, Math.round(rawPx)));
  widthInput.value = String(px);
  if (syncNum && document.activeElement !== widthNumInput) {
    widthNumInput.value = String(px);
  }
  bpBox.style.inlineSize = `${px}px`;
  swBox.style.inlineSize = `${px}px`;
  requestAnimationFrame(updateSwitcherBadge);
}

widthInput.addEventListener("input", () =>
  applyWhyWidth(Number(widthInput.value), true),
);
widthNumInput.addEventListener("input", () => {
  if (Number.isFinite(widthNumInput.valueAsNumber)) {
    applyWhyWidth(widthNumInput.valueAsNumber, false);
  }
});
widthNumInput.addEventListener("blur", () => {
  widthNumInput.value = widthInput.value;
});
widthNumInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") widthNumInput.blur();
});
structureToggle.addEventListener("click", () => {
  showWhyStructure = !showWhyStructure;
  structureToggle.setAttribute("aria-pressed", String(showWhyStructure));
  drawWhyStructure();
});
applyWhyWidth(680, true);

// ============================================================================
// Proof 3.1: One investigation card across 4 input modalities (Problem vs Solution)
// ============================================================================
type Modality = "mouse" | "keyboard" | "agent" | "touch";
let activeModality: Modality = "mouse";

const modalityRadios = [
  ...document.querySelectorAll<HTMLInputElement>('input[name="why-modality"]'),
];
const modTabControls = req<HTMLDivElement>("mod-tab-controls");
const modTabPrevBtn = req<HTMLButtonElement>("mod-tab-prev");
const modTabNextBtn = req<HTMLButtonElement>("mod-tab-next");
const modalityHint = req<HTMLSpanElement>("modality-hint");
const modProbBadge = req<HTMLSpanElement>("mod-prob-badge");
const modSolBadge = req<HTMLSpanElement>("mod-sol-badge");
const modProbCard = req<HTMLDivElement>("mod-prob-card");
const modSolCard = req<HTMLDivElement>("mod-sol-card");
const modProbOverlay = req<HTMLDivElement>("mod-prob-overlay");
const modSolOverlay = req<HTMLDivElement>("mod-sol-overlay");
const modProbCaption = req<HTMLParagraphElement>("mod-prob-caption");
const modSolCaption = req<HTMLParagraphElement>("mod-sol-caption");
const modProbTree = req<HTMLPreElement>("mod-prob-tree");
const modSolTree = req<HTMLPreElement>("mod-sol-tree");

const modProbNotesBtn = req<HTMLButtonElement>("mod-prob-notes-btn");
const modProbSheet = req<HTMLDivElement>("mod-prob-sheet");
const modProbSheetClose = req<HTMLButtonElement>("mod-prob-sheet-close");
const modProbFollow = req<HTMLButtonElement>("mod-prob-follow");

const modSolNotesBtn = req<HTMLButtonElement>("mod-sol-notes-btn");
const modSolSheet = req<HTMLElement>("mod-sol-sheet");
const modSolFollow = req<HTMLButtonElement>("mod-sol-follow");

let probFollowing = false;
let probNotesDroppedFocus = false;
let solNotesReturnedFocus = false;
let kbdStepIdx = 0; // 0..3 across Open notes, ↗, Follow investigation, Alert in Vercel
const KBD_STEP_COUNT = 4;

// Problem card: label-swapping button (mutates name, no aria-pressed)
modProbFollow.addEventListener("click", () => {
  probFollowing = !probFollowing;
  modProbFollow.textContent = probFollowing
    ? "Unfollow investigation"
    : "Follow investigation";
  renderModalityExample();
});

// Problem card: custom non-native notes sheet that drops focus to body on Escape/Close
function closeProbSheet() {
  if (modProbSheet.hidden) return;
  modProbSheet.hidden = true;
  (document.activeElement as HTMLElement | null)?.blur?.();
  document.body.focus?.();
  probNotesDroppedFocus = true;
  renderModalityExample();
}
modProbNotesBtn.addEventListener("click", () => {
  modProbSheet.hidden = !modProbSheet.hidden;
  if (!modProbSheet.hidden) modProbSheetClose.focus({ preventScroll: true });
});
modProbSheetClose.addEventListener("click", closeProbSheet);
const onProbEsc = (e: KeyboardEvent) => {
  if (e.key === "Escape" && !modProbSheet.hidden) closeProbSheet();
};
document.addEventListener("keydown", onProbEsc);
disposables.push(() => document.removeEventListener("keydown", onProbEsc));

// Solution card: stable-name aria-pressed toggle + native <dialog popover="auto">
modSolFollow.addEventListener("click", () => {
  const next = modSolFollow.getAttribute("aria-pressed") !== "true";
  modSolFollow.setAttribute("aria-pressed", String(next));
  renderModalityExample();
});

modSolNotesBtn.addEventListener("click", () => {
  modSolNotesBtn.focus({ preventScroll: true });
});
modSolSheet.addEventListener("toggle", (ev) => {
  const tEv = ev as ToggleEvent;
  if (tEv.newState === "closed") {
    solNotesReturnedFocus = document.activeElement === modSolNotesBtn;
    renderModalityExample();
  }
});

function drawFocusOverlay(
  stage: HTMLElement,
  overlay: HTMLElement,
  prefix: string,
  activeZeroIdx: number,
  conflictIdx = -1,
) {
  overlay.replaceChildren();
  const audit = auditSnapshot(stage);
  const stops = readAuditStops(audit);
  const overlayRect = overlay.getBoundingClientRect();
  let seqIndex = 0;

  for (const stop of stops) {
    if (!stop.sequentiallyFocusable) continue;
    const stopZeroIdx = seqIndex;
    seqIndex += 1;
    const isActive = stopZeroIdx === activeZeroIdx;
    const isConflict = isActive && stopZeroIdx === conflictIdx;

    const anchor = `--${prefix}-stop-${seqIndex}`;
    const box = document.createElement("div");
    box.className = "draft-focus-box";
    box.dataset.activeStop = String(isActive);
    if (isConflict) box.dataset.activeConflict = "true";
    box.style.left = `${stop.rect.left - overlayRect.left}px`;
    box.style.top = `${stop.rect.top - overlayRect.top}px`;
    box.style.width = `${stop.rect.width}px`;
    box.style.height = `${stop.rect.height}px`;
    box.style.setProperty("anchor-name", anchor);

    const chip = document.createElement("span");
    chip.className = "draft-chip surface-card text-high border-interactive";
    chip.dataset.activeStop = String(isActive);
    if (isConflict) chip.dataset.activeConflict = "true";
    chip.style.setProperty("position-anchor", anchor);
    chip.textContent = `${seqIndex}`;
    overlay.append(box, chip);
  }
  return { audit, seqCount: seqIndex };
}

function drawTargetOverlay(
  stage: HTMLElement,
  overlay: HTMLElement,
  markOverlaps: boolean,
) {
  overlay.replaceChildren();
  const audit = auditSnapshot(stage);
  const stops = readAuditStops(audit);
  const overlayRect = overlay.getBoundingClientRect();
  const rects = stops.filter((s) => s.sequentiallyFocusable).map((s) => s.rect);

  for (const r of rects) {
    const box = document.createElement("div");
    box.className = "draft-focus-box";
    box.style.left = `${r.left - overlayRect.left}px`;
    box.style.top = `${r.top - overlayRect.top}px`;
    box.style.width = `${r.width}px`;
    box.style.height = `${r.height}px`;
    overlay.append(box);
  }

  if (markOverlaps) {
    for (let i = 0; i < rects.length; i++) {
      for (let j = i + 1; j < rects.length; j++) {
        const a = rects[i]!;
        const b = rects[j]!;
        const left = Math.max(a.left, b.left);
        const right = Math.min(a.right, b.right);
        const top = Math.max(a.top, b.top);
        const bottom = Math.min(a.bottom, b.bottom);
        if (right - left > 1.5 && bottom - top > 1.5) {
          const hit = document.createElement("div");
          hit.className = "draft-overlap-hit";
          hit.style.left = `${left - overlayRect.left}px`;
          hit.style.top = `${top - overlayRect.top}px`;
          hit.style.width = `${right - left}px`;
          hit.style.height = `${bottom - top}px`;
          overlay.append(hit);
        }
      }
    }
  }
  return audit;
}

function renderModalityExample() {
  for (const radio of modalityRadios) {
    radio.checked = radio.value === activeModality;
  }
  modProbOverlay.replaceChildren();
  modSolOverlay.replaceChildren();
  modTabControls.hidden = activeModality !== "keyboard";
  modProbTree.hidden = activeModality !== "agent";
  modSolTree.hidden = activeModality !== "agent";

  modSolCard.dataset.simHoverNone = String(activeModality === "touch");

  if (activeModality === "mouse") {
    setRichText(
      modalityHint,
      "Hover the left card — Alert only appears on hover there, while the right keeps every action visible and disjoint.",
    );
    modProbBadge.className = "badge";
    modProbBadge.textContent = "Looks fine with a mouse";
    modSolBadge.className = "badge badge-pass";
    modSolBadge.textContent = "Visible, disjoint siblings";
    setRichText(
      modProbCaption,
      "`↗` is pinned inside Open notes’ padding, Alert hides behind `:hover`, and Follow clicks fine. A mouse check misses every cross-modality break.",
    );
    setRichText(
      modSolCaption,
      "One shared frame visually groups Open notes and `↗` as two disjoint siblings (zero hit-box overlap), and Alert stays quiet yet visible at rest — never gated behind `:hover`.",
    );
    return;
  }

  if (activeModality === "keyboard") {
    setRichText(
      modalityHint,
      "Step forward or back — watch stop 4 skip Alert on the left.",
    );
    const probActive = kbdStepIdx < 3 ? kbdStepIdx : -1;
    const prob = drawFocusOverlay(
      modProbCard,
      modProbOverlay,
      "prob",
      probActive,
      1,
    );
    const sol = drawFocusOverlay(
      modSolCard,
      modSolOverlay,
      "sol",
      kbdStepIdx,
      -1,
    );

    if (probNotesDroppedFocus) {
      modProbBadge.className = "badge badge-fail";
      modProbBadge.textContent = "Focus dropped to body · 1 hidden";
    } else if (kbdStepIdx === 0) {
      modProbBadge.className = "badge";
      modProbBadge.textContent = `Stop 1/${prob.seqCount} · Open notes`;
    } else if (kbdStepIdx === 1) {
      modProbBadge.className = "badge badge-fail";
      modProbBadge.textContent = `Stop 2/${prob.seqCount} · nested inside stop 1`;
    } else if (kbdStepIdx === 2) {
      modProbBadge.className = "badge";
      modProbBadge.textContent = `Stop 3/${prob.seqCount} · last stop in card`;
    } else {
      modProbBadge.className = "badge badge-fail";
      modProbBadge.textContent = "Focus left card · Alert skipped";
    }

    modSolBadge.className = "badge badge-pass";
    if (solNotesReturnedFocus) {
      modSolBadge.textContent = `Stop ${kbdStepIdx + 1}/${sol.seqCount} · focus returned`;
    } else if (kbdStepIdx === 0) {
      modSolBadge.textContent = `Stop 1/${sol.seqCount} · Open notes`;
    } else if (kbdStepIdx === 1) {
      modSolBadge.textContent = `Stop 2/${sol.seqCount} · disjoint sibling`;
    } else if (kbdStepIdx === 2) {
      modSolBadge.textContent = `Stop 3/${sol.seqCount} · Follow investigation`;
    } else {
      modSolBadge.textContent = `Stop 4/${sol.seqCount} · Alert reached`;
    }

    if (kbdStepIdx === 0) {
      setRichText(
        modProbCaption,
        "Stop 1 lands on Open notes. Press [[Tab]] to step to the inset `↗` inside it (or open Notes and press [[Esc]] to watch focus drop to `document.body`).",
      );
      setRichText(
        modSolCaption,
        'Stop 1 lands on Open notes, Alert stays in the natural Tab order as stop 4, and closing native `<dialog popover="auto">` Notes returns focus natively to Open notes.',
      );
    } else if (kbdStepIdx === 1) {
      setRichText(
        modProbCaption,
        "Stop 2 focuses `↗` inside stop 1’s border box — two tab stops sharing one overlapping hit box.",
      );
      setRichText(
        modSolCaption,
        "Stop 2 focuses `↗` beside Open notes inside the shared frame — disjoint siblings with zero overlap.",
      );
    } else if (kbdStepIdx === 2) {
      setRichText(
        modProbCaption,
        "Stop 3 is the last reachable stop in this card. Press [[Tab]] once more to see what happens to Alert.",
      );
      setRichText(
        modSolCaption,
        "Stop 3 focuses Follow investigation. Press [[Tab]] once more to reach Alert in Vercel.",
      );
    } else {
      setRichText(
        modProbCaption,
        '[[Tab]] jumped straight past the card: Alert only opens on `:hover` (`tabindex="-1"`), so keyboard users can never reach it.',
      );
      setRichText(
        modSolCaption,
        "Stop 4 lands directly on Alert in Vercel — visible at rest and reachable by [[Tab]] and [[Shift+Tab]] with no mouse.",
      );
    }
    return;
  }

  if (activeModality === "agent") {
    modalityHint.textContent =
      "Click Follow investigation on both cards and watch the accessibility trees below.";
    const probYaml = buildAgentYaml(modProbCard).yaml;
    const solYaml = buildAgentYaml(modSolCard).yaml;
    renderHighlightedYaml(modProbTree, probYaml);
    renderHighlightedYaml(modSolTree, solYaml);

    modProbBadge.className = probFollowing ? "badge badge-fail" : "badge";
    modProbBadge.textContent = probFollowing
      ? "Name mutated -> locator broken"
      : "Click Follow to mutate name";
    modSolBadge.className = "badge badge-pass";
    modSolBadge.textContent = `Stable name · pressed=${modSolFollow.getAttribute("aria-pressed")}`;
    setRichText(
      modProbCaption,
      probFollowing
        ? 'Button renamed itself to `"Unfollow investigation"` — `getByRole("button", { name: "Follow investigation" })` now fails.'
        : "Click Follow investigation above: swapping the label mutates the control’s identity in the tree instead of toggling `aria-pressed`.",
    );
    setRichText(
      modSolCaption,
      'Name stays `"Follow investigation"` while `[pressed=false/true]` carries the state cleanly for screen readers, tests, and agents.',
    );
    return;
  }

  // touch / D-pad / gaze
  modalityHint.textContent =
    "Coarse pointer & no hover — watch the split capsule adapt while staying grouped.";
  const probAudit = drawTargetOverlay(modProbCard, modProbOverlay, true);
  const solAudit = drawTargetOverlay(modSolCard, modSolOverlay, false);
  const probSpacing = probAudit.results.find(
    (r) =>
      (r.id as string) === "target-size-minimum" || (r.id as string) === "I9",
  );
  const solSpacing = solAudit.results.find(
    (r) =>
      (r.id as string) === "target-size-minimum" || (r.id as string) === "I9",
  );

  modProbBadge.className = "badge badge-fail";
  modProbBadge.textContent = `target-size ${probSpacing?.status.toUpperCase() ?? "FAIL"}: overlap · Alert trapped`;
  modSolBadge.className = "badge badge-pass";
  modSolBadge.textContent = `target-size ${solSpacing?.status.toUpperCase() ?? "PASS"}: coarse-safe · Alert visible`;
  setRichText(
    modProbCaption,
    "Without mouse hover, Alert stays trapped; meanwhile the inset `↗` stays a `28px` overlapping target inside Open notes (red hatch).",
  );
  setRichText(
    modSolCaption,
    "Under `@media (pointer: coarse)`, the split capsule expands targets and inner spacing with a wider gap to Follow, while Alert stays visible without hover.",
  );
}

function stepModalityTab(delta: number) {
  probNotesDroppedFocus = false;
  solNotesReturnedFocus = false;
  kbdStepIdx = (kbdStepIdx + delta + KBD_STEP_COUNT) % KBD_STEP_COUNT;
  renderModalityExample();
}

modTabPrevBtn.addEventListener("click", () => stepModalityTab(-1));
modTabNextBtn.addEventListener("click", () => stepModalityTab(1));

const probFocusOrder = [
  ...modProbCard.querySelectorAll<HTMLElement>("button, a[href]"),
].filter((el) => el.tabIndex >= 0);
const solFocusOrder = [
  ...modSolCard.querySelectorAll<HTMLElement>("button, a[href]"),
].filter((el) => el.tabIndex >= 0);
probFocusOrder.forEach((el, idx) => {
  el.addEventListener("focus", () => {
    if (activeModality !== "keyboard") return;
    kbdStepIdx = idx;
    renderModalityExample();
  });
});
solFocusOrder.forEach((el, idx) => {
  el.addEventListener("focus", () => {
    if (activeModality !== "keyboard") return;
    kbdStepIdx = idx;
    renderModalityExample();
  });
});

for (const radio of modalityRadios) {
  radio.addEventListener("change", () => {
    if (radio.checked) {
      activeModality = radio.value as Modality;
      if (activeModality === "keyboard") kbdStepIdx = 0;
      renderModalityExample();
    }
  });
}
window.addEventListener("resize", () => {
  if (activeModality === "keyboard" || activeModality === "touch")
    renderModalityExample();
});
renderModalityExample();

// ============================================================================
// Proof 3.2: "Dismiss" is not the Escape key (Desktop Escape / IME / Platform)
// ============================================================================
type DismissMode = "desktop" | "ime" | "platform";
let dismissMode: DismissMode = "desktop";
let disProbOpen = true;
let disSolOpen = true;
let disSolComposing = false;
let lastPlatformChannel = "Android Back";

const dismissModeRadios = [
  ...document.querySelectorAll<HTMLInputElement>(
    'input[name="why-dismiss-mode"]',
  ),
];
const dismissEscBtn = req<HTMLButtonElement>("dismiss-esc-btn");
const dismissEscLabel = req<HTMLSpanElement>("dismiss-esc-label");
const dismissPlatformBtnsWrap = req<HTMLDivElement>("dismiss-platform-btns");
const dismissPlatformBtns = [
  ...dismissPlatformBtnsWrap.querySelectorAll<HTMLButtonElement>(
    "[data-close-channel]",
  ),
];
const dismissResetBtn = req<HTMLButtonElement>("dismiss-reset-btn");

const disProbBadge = req<HTMLSpanElement>("dis-prob-badge");
const disProbDialog = req<HTMLDivElement>("dis-prob-dialog");
const disProbIme = req<HTMLSpanElement>("dis-prob-ime");
const disProbClosed = req<HTMLParagraphElement>("dis-prob-closed");
const disProbCaption = req<HTMLParagraphElement>("dis-prob-caption");

const disSolBadge = req<HTMLSpanElement>("dis-sol-badge");
const disSolDialog = req<HTMLDivElement>("dis-sol-dialog");
const disSolIme = req<HTMLSpanElement>("dis-sol-ime");
const disSolClosed = req<HTMLParagraphElement>("dis-sol-closed");
const disSolCaption = req<HTMLParagraphElement>("dis-sol-caption");

function resetDismissState(mode: DismissMode) {
  dismissMode = mode;
  disProbOpen = true;
  disSolOpen = true;
  disSolComposing = mode === "ime";
  renderDismissExample("initial");
}

function renderDismissExample(phase: "initial" | "fired") {
  for (const radio of dismissModeRadios) {
    radio.checked = radio.value === dismissMode;
  }

  dismissEscBtn.hidden = dismissMode === "platform";
  dismissPlatformBtnsWrap.hidden = dismissMode !== "platform";

  disProbDialog.hidden = !disProbOpen;
  disProbClosed.hidden = disProbOpen;
  disProbIme.hidden = !(disProbOpen && dismissMode === "ime");

  disSolDialog.hidden = !disSolOpen;
  disSolClosed.hidden = disSolOpen;
  disSolIme.hidden = !(disSolOpen && disSolComposing);

  if (dismissMode === "desktop") {
    dismissEscLabel.textContent = "Dismiss";
    if (phase === "initial") {
      disProbBadge.className = "badge";
      disProbBadge.textContent = "Dialog open";
      disSolBadge.className = "badge badge-pass";
      disSolBadge.textContent = "Dialog open";
      setRichText(
        disProbCaption,
        'Raw `keydown === "Escape"` closes the custom `<div>` cleanly on a US desktop keyboard.',
      );
      setRichText(
        disSolCaption,
        'Native `<dialog>` and `popover="auto"` also close cleanly when you press [[Esc]] — with zero custom `Escape` listener.',
      );
    } else {
      disProbBadge.className = "badge";
      disProbBadge.textContent = "Closed on Escape";
      setRichText(
        disProbClosed,
        "Dialog closed — works on an English desktop keyboard.",
      );
      disSolBadge.className = "badge badge-pass";
      disSolBadge.textContent = "Closed cleanly";
      setRichText(disSolClosed, "Dialog closed via native `CloseRequest`.");
    }
    return;
  }

  if (dismissMode === "ime") {
    dismissEscLabel.textContent = disSolComposing
      ? "Cancel 日本語 menu"
      : "Dismiss dialog";

    if (phase === "initial") {
      disProbBadge.className = "badge";
      disProbBadge.textContent = "Composing にほんご";
      disSolBadge.className = "badge badge-pass";
      disSolBadge.textContent = "Composing にほんご";
      setRichText(
        disProbCaption,
        "Pressing [[Esc]] here is meant to dismiss the 日本語 IME candidate menu — not close the dialog.",
      );
      setRichText(
        disSolCaption,
        "Native `<dialog>` (and any handler checking `e.isComposing`) lets the browser cancel the IME candidate menu first without closing the dialog.",
      );
    } else {
      if (!disProbOpen) {
        disProbBadge.className = "badge badge-fail";
        disProbBadge.textContent = "Dialog closed · draft lost";
        setRichText(
          disProbClosed,
          'Raw `keydown === "Escape"` ignored `e.isComposing`, closed the dialog, and wiped the note.',
        );
      }
      if (disSolOpen && !disSolComposing) {
        disSolBadge.className = "badge badge-pass";
        disSolBadge.textContent = "IME canceled · draft kept";
        setRichText(
          disSolCaption,
          "First [[Esc]] canceled only the IME composition. Press [[Esc]] a second time to dismiss the dialog.",
        );
      } else if (!disSolOpen) {
        disSolBadge.className = "badge badge-pass";
        disSolBadge.textContent = "Closed on 2nd Escape";
        setRichText(
          disSolClosed,
          "Composition had already finished, so the second [[Esc]] dismissed the dialog cleanly.",
        );
      }
    }
    return;
  }

  // platform CloseRequest (Android Back / Xbox B / VoiceOver two-finger scrub)
  if (phase === "initial") {
    disProbBadge.className = "badge";
    disProbBadge.textContent = "Dialog open";
    disSolBadge.className = "badge badge-pass";
    disSolBadge.textContent = "Dialog open";
    setRichText(
      disProbCaption,
      "Try Android Back, Xbox\u00a0[[B]], or VoiceOver Z-scrub above — they emit a platform `CloseRequest`, not a synthetic `Escape` key.",
    );
    setRichText(
      disSolCaption,
      'Native `<dialog>` and `popover="auto"` receive platform close gestures directly (and `CloseWatcher` covers custom surfaces where supported).',
    );
  } else {
    disProbBadge.className = "badge badge-fail";
    disProbBadge.textContent = `Stuck open · ${lastPlatformChannel} ignored`;
    setRichText(
      disProbCaption,
      `${lastPlatformChannel} fired no \`keydown === "Escape"\` event, so the custom \`<div>\` stays trapped on screen.`,
    );
    disSolBadge.className = "badge badge-pass";
    disSolBadge.textContent = `Dismissed via ${lastPlatformChannel}`;
    setRichText(
      disSolClosed,
      `Dismissed cleanly by the browser’s native \`CloseRequest\` channel (${lastPlatformChannel}).`,
    );
  }
}

for (const radio of dismissModeRadios) {
  radio.addEventListener("change", () => {
    if (radio.checked) resetDismissState(radio.value as DismissMode);
  });
}

dismissEscBtn.addEventListener("click", () => {
  if (dismissMode === "desktop") {
    disProbOpen = false;
    disSolOpen = false;
  } else if (dismissMode === "ime") {
    disProbOpen = false;
    if (disSolComposing) {
      disSolComposing = false;
    } else {
      disSolOpen = false;
    }
  }
  renderDismissExample("fired");
});

for (const btn of dismissPlatformBtns) {
  btn.addEventListener("click", () => {
    lastPlatformChannel = btn.dataset.closeChannel ?? "Platform Back";
    disSolOpen = false;
    renderDismissExample("fired");
  });
}

dismissResetBtn.addEventListener("click", () => resetDismissState(dismissMode));
resetDismissState("desktop");

// ============================================================================
// Proof 3.3: Exploring should not commit (Mouse / Keyboard / D-pad & Controller)
// ============================================================================
type ExploreMode = "mouse" | "keyboard" | "controller";
let exploreMode: ExploreMode = "mouse";
const ENV_NAMES = ["Production", "Staging", "Preview"] as const;
type EnvName = (typeof ENV_NAMES)[number];

const exploreModeRadios = [
  ...document.querySelectorAll<HTMLInputElement>(
    'input[name="why-explore-mode"]',
  ),
];
const exploreHint = req<HTMLSpanElement>("explore-hint");
const exploreKbdControls = req<HTMLDivElement>("explore-kbd-controls");
const exploreTabPrevBtn = req<HTMLButtonElement>("explore-tab-prev");
const exploreTabNextBtn = req<HTMLButtonElement>("explore-tab-next");
const exploreEnterBtn = req<HTMLButtonElement>("explore-enter-btn");
const exploreKbdResetBtn = req<HTMLButtonElement>("explore-kbd-reset");
const exploreCtrlControls = req<HTMLDivElement>("explore-ctrl-controls");
const explorePrevBtn = req<HTMLButtonElement>("explore-prev-btn");
const exploreStepBtn = req<HTMLButtonElement>("explore-step-btn");
const exploreCommitBtn = req<HTMLButtonElement>("explore-commit-btn");
const exploreResetBtn = req<HTMLButtonElement>("explore-reset-btn");

const expProbBadge = req<HTMLSpanElement>("exp-prob-badge");
const expProbActive = req<HTMLSpanElement>("exp-prob-active");
const expProbList = req<HTMLDivElement>("exp-prob-list");
const expProbCaption = req<HTMLParagraphElement>("exp-prob-caption");

const expSolBadge = req<HTMLSpanElement>("exp-sol-badge");
const expSolActive = req<HTMLSpanElement>("exp-sol-active");
const expSolList = req<HTMLDivElement>("exp-sol-list");
const expSolCaption = req<HTMLParagraphElement>("exp-sol-caption");

const probEnvBtns = [
  ...expProbList.querySelectorAll<HTMLButtonElement>("[data-env]"),
];
const solEnvBtns = [
  ...expSolList.querySelectorAll<HTMLButtonElement>("[data-env]"),
];

let scanFocusIdx = 0;
let probSelectedEnv: EnvName = "Production";
let solSelectedEnv: EnvName = "Production";
let probUnintendedCount = 0;
let solCommittedExplicit = false;

function renderExploreExample() {
  for (const radio of exploreModeRadios) {
    radio.checked = radio.value === exploreMode;
  }
  exploreHint.hidden = exploreMode !== "mouse";
  exploreKbdControls.hidden = exploreMode !== "keyboard";
  exploreCtrlControls.hidden = exploreMode !== "controller";

  expProbActive.textContent = `Active: ${probSelectedEnv}`;
  expSolActive.textContent = `Active: ${solSelectedEnv}`;

  const isScanning = exploreMode !== "mouse";
  probEnvBtns.forEach((btn, idx) => {
    const env = btn.dataset.env as EnvName;
    btn.setAttribute("aria-pressed", String(env === probSelectedEnv));
    btn.dataset.scanFocus = String(isScanning && idx === scanFocusIdx);
  });
  solEnvBtns.forEach((btn, idx) => {
    const env = btn.dataset.env as EnvName;
    btn.setAttribute("aria-pressed", String(env === solSelectedEnv));
    btn.dataset.scanFocus = String(isScanning && idx === scanFocusIdx);
  });

  if (exploreMode === "mouse") {
    exploreHint.textContent =
      "Both cards behave identically with a mouse — try Keyboard or D-pad / Controller to see them diverge.";
    expProbBadge.className = "badge";
    expProbBadge.textContent =
      probSelectedEnv === "Production"
        ? "Same on mouse"
        : `Same on mouse · ${probSelectedEnv}`;
    expSolBadge.className = "badge badge-pass";
    expSolBadge.textContent =
      solSelectedEnv === "Production"
        ? "Same on mouse"
        : `Same on mouse · ${solSelectedEnv}`;
    setRichText(
      expProbCaption,
      "Behaves identically with a mouse: moving the pointer over Staging never fires `focus`, so clicking Preview hides the bug.",
    );
    setRichText(
      expSolCaption,
      "Behaves identically with a mouse, because switching waits for explicit activation (`click`, [[Enter]], [[A]]) — never `focus`.",
    );
    return;
  }

  const focusedName = ENV_NAMES[scanFocusIdx]!;
  const commitKey = exploreMode === "keyboard" ? "[[Enter]]" : "[[A]]";
  const moveHint =
    exploreMode === "keyboard"
      ? "Step with [[Tab]] / [[Shift+Tab]]: moving focus immediately mutates the active query target."
      : "Step with D-pad Up / Down: moving focus immediately mutates the active query target.";

  if (probUnintendedCount > 0) {
    expProbBadge.className = "badge badge-fail";
    expProbBadge.textContent = `${probUnintendedCount} unintended switch${probUnintendedCount === 1 ? "" : "es"}`;
  } else {
    expProbBadge.className = "badge";
    expProbBadge.textContent = "Step focus to reach Preview";
  }

  expSolBadge.className = "badge badge-pass";
  expSolBadge.textContent = solCommittedExplicit
    ? `Committed ${solSelectedEnv} explicitly`
    : `0 unintended switches · viewing ${focusedName}`;

  setRichText(
    expProbCaption,
    probUnintendedCount > 0
      ? `Stepping focus across options fired ${probUnintendedCount} live environment switch${probUnintendedCount === 1 ? "" : "es"} before you ever pressed ${commitKey}.`
      : moveHint,
  );
  setRichText(
    expSolCaption,
    solCommittedExplicit
      ? `Browsing left the active target untouched until you explicitly committed ${solSelectedEnv}.`
      : `Focus moved to ${focusedName} while Active stays ${solSelectedEnv}. Press ${commitKey} to commit it.`,
  );
}

function resetExplore() {
  scanFocusIdx = 0;
  probSelectedEnv = "Production";
  solSelectedEnv = "Production";
  probUnintendedCount = 0;
  solCommittedExplicit = false;
  renderExploreExample();
}

for (const radio of exploreModeRadios) {
  radio.addEventListener("change", () => {
    if (radio.checked) {
      exploreMode = radio.value as ExploreMode;
      resetExplore();
    }
  });
}

function stepExplore(delta: number) {
  scanFocusIdx = (scanFocusIdx + delta + ENV_NAMES.length) % ENV_NAMES.length;
  const nextEnv = ENV_NAMES[scanFocusIdx]!;
  if (nextEnv !== probSelectedEnv) {
    probSelectedEnv = nextEnv;
    probUnintendedCount += 1;
  }
  solCommittedExplicit = false;
  renderExploreExample();
}

function commitExplore() {
  const targetEnv = ENV_NAMES[scanFocusIdx]!;
  probSelectedEnv = targetEnv;
  solSelectedEnv = targetEnv;
  solCommittedExplicit = true;
  renderExploreExample();
}

exploreTabPrevBtn.addEventListener("click", () => stepExplore(-1));
exploreTabNextBtn.addEventListener("click", () => stepExplore(1));
exploreEnterBtn.addEventListener("click", commitExplore);
exploreKbdResetBtn.addEventListener("click", resetExplore);

explorePrevBtn.addEventListener("click", () => stepExplore(-1));
exploreStepBtn.addEventListener("click", () => stepExplore(1));
exploreCommitBtn.addEventListener("click", commitExplore);
exploreResetBtn.addEventListener("click", resetExplore);

probEnvBtns.forEach((btn, idx) => {
  btn.addEventListener("focus", () => {
    if (exploreMode === "mouse") return;
    const env = btn.dataset.env as EnvName;
    scanFocusIdx = idx;
    if (env !== probSelectedEnv) {
      probSelectedEnv = env;
      probUnintendedCount += 1;
    }
    renderExploreExample();
  });
  btn.addEventListener("click", () => {
    probSelectedEnv = btn.dataset.env as EnvName;
    scanFocusIdx = idx;
    renderExploreExample();
  });
});

solEnvBtns.forEach((btn, idx) => {
  btn.addEventListener("focus", () => {
    if (exploreMode === "mouse") return;
    scanFocusIdx = idx;
    solCommittedExplicit = false;
    renderExploreExample();
  });
  btn.addEventListener("click", () => {
    solSelectedEnv = btn.dataset.env as EnvName;
    scanFocusIdx = idx;
    solCommittedExplicit = true;
    renderExploreExample();
  });
});

resetExplore();

// ============================================================================
// Proof 3.4: Dynamic Focus Continuity (2 true Problem vs. Solution scenarios)
// ============================================================================
type FocusScene = "trigger" | "boundary";
const focusSceneRadios = [
  ...document.querySelectorAll<HTMLInputElement>(
    'input[name="why-focus-scene"]',
  ),
];
const sceneTrigger = req<HTMLDivElement>("scene-trigger");
const sceneBoundary = req<HTMLDivElement>("scene-boundary");

function setFocusScene(scene: FocusScene) {
  for (const radio of focusSceneRadios) {
    radio.checked = radio.value === scene;
  }
  sceneTrigger.hidden = scene !== "trigger";
  sceneBoundary.hidden = scene !== "boundary";
}

for (const radio of focusSceneRadios) {
  radio.addEventListener("change", () => {
    if (radio.checked) setFocusScene(radio.value as FocusScene);
  });
}

function describeFocusTarget(el: Element | null, scope?: HTMLElement): string {
  if (!el || el === document.body || el === document.documentElement) {
    return "document.body";
  }
  const tag = el.tagName.toLowerCase();
  if (
    tag === "button" ||
    tag === "a" ||
    tag === "input" ||
    tag === "select" ||
    tag === "textarea" ||
    (scope && scope.contains(el))
  ) {
    const raw = (el.textContent ?? "").replace(/\s+/g, " ").trim();
    if (raw) return raw.length > 32 ? `${raw.slice(0, 31)}\u2026` : raw;
  }
  return el.id ? `<${tag}#${el.id}>` : `<${tag}>`;
}

// Scenario 3.4A — Problem: invoker-only restore drops focus to body
const trigProbMore = req<HTMLButtonElement>("trig-prob-more");
const trigProbWiden = req<HTMLButtonElement>("trig-prob-widen");
const trigProbPopover = req<HTMLDivElement>("trig-prob-popover");
const trigProbClose = req<HTMLButtonElement>("trig-prob-close");
const trigProbFocus = req<HTMLParagraphElement>("trig-prob-focus");
const trigProbBadge = req<HTMLSpanElement>("trig-prob-badge");

let probMoreHidden = false;
trigProbWiden.addEventListener("mousedown", (e) => e.preventDefault());
trigProbWiden.addEventListener("click", () => {
  probMoreHidden = !probMoreHidden;
  trigProbMore.hidden = probMoreHidden;
  trigProbWiden.textContent = probMoreHidden
    ? "Narrow row (show More)"
    : "Widen row (hide More)";
});
trigProbClose.addEventListener("click", () => trigProbPopover.hidePopover?.());
trigProbPopover.addEventListener("toggle", (ev) => {
  const e = ev as ToggleEvent;
  if (e.newState === "open") {
    trigProbClose.focus({ preventScroll: true });
  } else if (e.newState === "closed") {
    trigProbMore.focus({ preventScroll: true });
    if (trigProbMore.hidden || document.activeElement !== trigProbMore) {
      (document.activeElement as HTMLElement | null)?.blur?.();
      document.body.focus?.();
    }
    const act = document.activeElement;
    const lost = !act || act === document.body;
    trigProbFocus.textContent = `activeElement: ${lost ? "document.body (LOST)" : "More"}`;
    trigProbBadge.className = lost ? "badge badge-fail" : "badge";
    trigProbBadge.textContent = lost
      ? "Focus dropped to body"
      : "Returned to More (still visible)";
  }
});

// Scenario 3.4A — Solution: operation-specific continuation (6 lines, no shim)
const trigSolSession = req<HTMLButtonElement>("trig-sol-session");
const trigSolMore = req<HTMLButtonElement>("trig-sol-more");
const trigSolWiden = req<HTMLButtonElement>("trig-sol-widen");
const trigSolPopover = req<HTMLDivElement>("trig-sol-popover");
const trigSolFocus = req<HTMLParagraphElement>("trig-sol-focus");
const trigSolBadge = req<HTMLSpanElement>("trig-sol-badge");

let solMoreHidden = false;
trigSolWiden.addEventListener("mousedown", (e) => e.preventDefault());
trigSolWiden.addEventListener("click", () => {
  solMoreHidden = !solMoreHidden;
  trigSolMore.hidden = solMoreHidden;
  trigSolWiden.setAttribute("aria-pressed", String(solMoreHidden));
});
trigSolMore.addEventListener("click", () => {
  trigSolMore.focus({ preventScroll: true });
});
trigSolPopover.addEventListener("toggle", (ev) => {
  const e = ev as ToggleEvent;
  if (e.newState !== "closed") return;
  const active = document.activeElement;
  const stranded =
    !active ||
    active === document.body ||
    active === document.documentElement ||
    trigSolPopover.contains(active);
  if (stranded) {
    (trigSolMore.hidden ? trigSolSession : trigSolMore).focus({
      preventScroll: true,
    });
  }
  const landed = document.activeElement;
  const label = describeFocusTarget(
    landed,
    trigSolSession.parentElement ?? undefined,
  );
  trigSolFocus.textContent = `activeElement: ${label}`;
  trigSolBadge.className = "badge badge-pass";
  trigSolBadge.textContent = `Focus -> ${label}`;
});

// Scenario 3.4B — Problem: naive reorder disables focused button and drops focus to body
const naiveList = req<HTMLOListElement>("naive-reorder-list");
const bndProbFocus = req<HTMLParagraphElement>("bnd-prob-focus");
const bndProbBadge = req<HTMLSpanElement>("bnd-prob-badge");

function syncNaiveButtons() {
  const items = [
    ...naiveList.querySelectorAll<HTMLElement>("[data-naive-item]"),
  ];
  items.forEach((item, idx) => {
    const up = item.querySelector<HTMLButtonElement>("[data-naive-up]");
    const down = item.querySelector<HTMLButtonElement>("[data-naive-down]");
    if (up) up.disabled = idx === 0;
    if (down) down.disabled = idx === items.length - 1;
  });
}

naiveList.addEventListener("click", (e) => {
  const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>(
    "button",
  );
  if (!btn) return;
  const item = btn.closest<HTMLElement>("[data-naive-item]");
  if (!item) return;
  if (btn.hasAttribute("data-naive-up") && item.previousElementSibling) {
    naiveList.insertBefore(item, item.previousElementSibling);
  } else if (btn.hasAttribute("data-naive-down") && item.nextElementSibling) {
    naiveList.insertBefore(item.nextElementSibling, item);
  }
  syncNaiveButtons();
  requestAnimationFrame(() => {
    const act = document.activeElement;
    const lost = !act || act === document.body;
    bndProbFocus.textContent = `activeElement: ${lost ? "document.body (LOST)" : describeFocusTarget(act, naiveList)}`;
    bndProbBadge.className = lost ? "badge badge-fail" : "badge";
    bndProbBadge.textContent = lost ? "Focus dropped to body" : "Still focused";
  });
});

// Scenario 3.4B — Solution: move-the-neighbour + aria-disabled="true" + spoken boundary no-op
const reorderList = req<HTMLOListElement>("why-reorder-list");
const reorderStatus = req<HTMLParagraphElement>("why-reorder-status");
const reorderBadge = req<HTMLSpanElement>("reorder-audit-badge");

function moveNeighbour(
  parent: HTMLElement,
  node: Element,
  before: Node | null,
) {
  const maybeParent = parent as HTMLElement & {
    moveBefore?: (moved: Node, child: Node | null) => void;
  };
  if (typeof maybeParent.moveBefore === "function") {
    try {
      maybeParent.moveBefore(node, before);
      return;
    } catch {
      // Fall back to insertBefore
    }
  }
  parent.insertBefore(node, before);
}

function syncReorderBoundaries() {
  const items = [
    ...reorderList.querySelectorAll<HTMLElement>("[data-reorder-item]"),
  ];
  items.forEach((item, idx) => {
    item
      .querySelector<HTMLButtonElement>("[data-reorder-up]")
      ?.setAttribute("aria-disabled", String(idx === 0));
    item
      .querySelector<HTMLButtonElement>("[data-reorder-down]")
      ?.setAttribute("aria-disabled", String(idx === items.length - 1));
  });
}

reorderList.addEventListener("click", (event) => {
  const btn = (event.target as Element | null)?.closest<HTMLButtonElement>(
    "[data-reorder-up], [data-reorder-down]",
  );
  const item = btn?.closest<HTMLElement>("[data-reorder-item]");
  if (!btn || !item || item.parentElement !== reorderList) return;
  // Ensure clicked button holds focus on macOS WebKit too
  btn.focus({ preventScroll: true });

  const label = item.dataset.reorderLabel ?? "Step";
  if (btn.hasAttribute("data-reorder-up")) {
    const prev = item.previousElementSibling;
    if (!prev) {
      reorderStatus.textContent = `${label} is already first.`;
      reorderBadge.className = "badge badge-pass";
      reorderBadge.textContent = "Already first · focus kept";
      return;
    }
    // Move the neighbour around the focused item so the focused button never detaches.
    moveNeighbour(reorderList, prev, item.nextElementSibling);
  } else {
    const next = item.nextElementSibling;
    if (!next) {
      reorderStatus.textContent = `${label} is already last.`;
      reorderBadge.className = "badge badge-pass";
      reorderBadge.textContent = "Already last · focus kept";
      return;
    }
    moveNeighbour(reorderList, next, item);
  }

  syncReorderBoundaries();
  const items = [
    ...reorderList.querySelectorAll<HTMLElement>("[data-reorder-item]"),
  ];
  const pos = items.indexOf(item) + 1;
  reorderStatus.textContent = `Moved "${label}" to position ${pos} of ${items.length}.`;
  const act = document.activeElement;
  const kept = Boolean(act && reorderList.contains(act));
  reorderBadge.className = kept ? "badge badge-pass" : "badge badge-fail";
  reorderBadge.textContent = kept
    ? `Focus kept on ${describeFocusTarget(act, reorderList)}`
    : `Focus -> ${describeFocusTarget(act)}`;
});

// Sync all native radio groups cleanly on bfcache restoration
window.addEventListener("pageshow", () => {
  const s = surfaceRadios.find((r) => r.checked);
  if (s) {
    surfaceChoice = s.value as SurfaceChoice;
    syncColorProof();
  }
  const m = modalityRadios.find((r) => r.checked);
  if (m) {
    activeModality = m.value as Modality;
    renderModalityExample();
  }
  const d = dismissModeRadios.find((r) => r.checked);
  if (d) resetDismissState(d.value as DismissMode);
  const ex = exploreModeRadios.find((r) => r.checked);
  if (ex) {
    exploreMode = ex.value as ExploreMode;
    resetExplore();
  }
  const fs = focusSceneRadios.find((r) => r.checked);
  if (fs) setFocusScene(fs.value as FocusScene);
});

// Build-time Shiki highlighted snippet in callout box
const whyAxeSnippet = req<HTMLPreElement>("why-axe-snippet");
const whySnippet = HIGHLIGHTED_SNIPPETS["why-axe"];
if (whySnippet) renderHighlightedSnippet(whyAxeSnippet, whySnippet);

window.addEventListener("pagehide", (event) => {
  if (event.persisted) return;
  for (const fn of disposables) fn();
  siteTheme.dispose();
});
