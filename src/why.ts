import { defineAxiomaticLayout } from "@design-axioms/layout";
import {
  auditSnapshot,
  buildAgentYaml,
} from "@design-axioms/interaction/auditor";
import {
  DEFAULT_CARD_APCA,
  HIGHLIGHTED_SNIPPETS,
} from "./snippets.generated.ts";
import { getSiteThemeStore } from "./theme-state.ts";
import {
  enhanceTokenPills,
  renderApcaBadge,
  renderHighlightedSnippet,
  renderHighlightedYaml,
  setRichText,
} from "./tokens.ts";

type ColorRuntime = typeof import("./theme.ts");

defineAxiomaticLayout();
const siteTheme = getSiteThemeStore();
enhanceTokenPills();

function req<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing #${id}`);
  return el as T;
}

const disposables: Array<() => void> = [];

let colorRuntime: ColorRuntime | null = null;
let colorRuntimePromise: Promise<ColorRuntime> | null = null;

function loadColorRuntime(): Promise<ColorRuntime> {
  if (colorRuntime) return Promise.resolve(colorRuntime);
  colorRuntimePromise ??= import("./theme.ts").then((mod) => {
    mod.initSiteTheme();
    colorRuntime = mod;
    return mod;
  });
  return colorRuntimePromise;
}

if (siteTheme.hasCustomKeyColors()) {
  void loadColorRuntime().then(() => syncColorProof());
}

// ============================================================================
// Proof 1: Color — surface-solved roles vs. fixed hex (#4b5563)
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
  void loadColorRuntime().then((mod) => {
    const parsed = mod.parseKeyColor(siteTheme.getState().brandHex) ?? {
      hue: 288,
      chroma: 0.18,
    };
    const chroma = parsed.chroma < 0.02 ? 0.16 : parsed.chroma;
    siteTheme.setKeyColor("brand", mod.formatOklchHex(0.6, chroma, hue));
  });
}

brandHueSlider.addEventListener("input", () => {
  applyBrandHue(Number(brandHueSlider.value));
});

const FIXED_SURFACE_NOTE: Record<
  SurfaceChoice,
  { readonly lc: number; readonly note: string }
> = {
  light: { lc: DEFAULT_CARD_APCA.fixedLight, note: "passes in light" },
  dark: { lc: DEFAULT_CARD_APCA.fixedDark, note: "fails on dark" },
  tinted: { lc: DEFAULT_CARD_APCA.fixedTinted, note: "fails on brand" },
};

function syncColorProof() {
  for (const radio of surfaceRadios) {
    radio.checked = radio.value === surfaceChoice;
  }
  fixedCard.dataset.surface = surfaceChoice;

  const st = siteTheme.getState();
  const parsedBrand = colorRuntime?.parseKeyColor(st.brandHex) ?? {
    hue: 288,
    chroma: 0.18,
  };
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

  const fixedSpec = FIXED_SURFACE_NOTE[surfaceChoice];
  renderApcaBadge(hexApcaBadge, fixedSpec.lc, {
    target: 75,
    label: fixedSpec.note,
  });

  const isHc = st.regime === "hc";
  const solvedMode = surfaceChoice === "light" ? "light" : "dark";
  axmShell.style.colorScheme = solvedMode;
  axmShell.classList.toggle("hue-brand", isTinted);
  axmActionBtn.classList.toggle("surface-action", isTinted);
  axmActionBtn.classList.toggle("surface-workspace", !isTinted);

  let solvedLc: number =
    solvedMode === "light"
      ? isHc
        ? DEFAULT_CARD_APCA.solvedLightHc
        : DEFAULT_CARD_APCA.solvedLight
      : isHc
        ? DEFAULT_CARD_APCA.solvedDarkHc
        : DEFAULT_CARD_APCA.solvedDark;

  if (colorRuntime) {
    const solved = colorRuntime.initSiteTheme().getSolvedOutput();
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
      solvedLc = colorRuntime.contrastForPair(fgL, bgL);
    }
  }

  const modeTag = isTinted ? "brand" : solvedMode;
  renderApcaBadge(axmApcaBadge, solvedLc, {
    target: 75,
    label: isHc ? `solved (${modeTag}, HC)` : `solved (${modeTag})`,
    status: solvedLc >= 75 ? "met" : "close",
  });
}

for (const radio of surfaceRadios) {
  radio.addEventListener("change", () => {
    if (radio.checked) {
      surfaceChoice = radio.value as SurfaceChoice;
      if (surfaceChoice === "tinted") {
        void loadColorRuntime().then(() => syncColorProof());
      }
      syncColorProof();
    }
  });
}

syncColorProof();
disposables.push(
  siteTheme.subscribe(() => {
    if (siteTheme.hasCustomKeyColors() && !colorRuntime) {
      void loadColorRuntime().then(() => syncColorProof());
    }
    syncColorProof();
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
// Proof 3: One investigation card across 4 input modalities (Problem vs Solution)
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
  const stops = audit.surface.stops;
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
  const stops = audit.surface.stops;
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
  if (activeModality === "keyboard" || activeModality === "touch") {
    renderModalityExample();
  }
});
renderModalityExample();

// Sync radios cleanly on bfcache restoration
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
});

// Build-time Shiki highlighted snippet in callout box
const whyAxeSnippet = req<HTMLPreElement>("why-axe-snippet");
const whySnippet = HIGHLIGHTED_SNIPPETS["why-axe"];
if (whySnippet) renderHighlightedSnippet(whyAxeSnippet, whySnippet);

window.addEventListener("pagehide", (event) => {
  if (event.persisted) return;
  for (const fn of disposables) fn();
});
