/**
 * Shared live Theme runtime and Masthead Theme Popover for all 3 pages.
 *
 * Uses @design-axioms/color's real reactive solver, native <color-slider>,
 * and solver-generated highContrastSimulationClass ("hc-simulate") +
 * forcedColorsSimulationClass ("fc-simulate").
 */
import { setRichText } from "./tokens.ts";
import {
  DEFAULT_CONFIG,
  createReactiveTheme,
  formatOklchHex,
  parseKeyColor,
  registerColorSlider,
  solve,
  type ReactiveTheme,
  type SolverConfig,
  type SolverOutput,
} from "@design-axioms/color/browser";
import {
  createReturnPolicy,
  watchCloseRequest,
} from "@design-axioms/interaction/shims";

export type ColorSchemeChoice = "system" | "light" | "dark";
export type AccessibilityRegime = "default" | "hc" | "forced";

export interface ThemeState {
  scheme: ColorSchemeChoice;
  regime: AccessibilityRegime;
  brandHex: string;
  accentHex: string;
}

const STORAGE_KEY = "axm-holistic-theme-v1";
const DEFAULT_BRAND = DEFAULT_CONFIG.keyColors?.brand ?? "#6e56cf";
const DEFAULT_ACCENT = DEFAULT_CONFIG.keyColors?.accent ?? "#0891b2";

const PRESETS: ReadonlyArray<{ readonly name: string; readonly hex: string }> =
  [
    { name: "Neutral", hex: "#808080" },
    { name: "Violet", hex: "#6e56cf" },
    { name: "Teal", hex: "#0891b2" },
    { name: "Green", hex: "#22c55e" },
    { name: "Amber", hex: "#eab308" },
    { name: "Red", hex: "#ef4444" },
  ];

export const LANDMARKS_JSON = JSON.stringify(
  PRESETS.filter((p) => p.name !== "Neutral")
    .map((p) => {
      const parsed = parseKeyColor(p.hex);
      return parsed
        ? {
            value: Math.round(parsed.hue),
            color: `oklch(0.6 ${parsed.chroma} ${parsed.hue})`,
            name: p.name,
          }
        : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .toSorted((a, b) => a.value - b.value),
);

function loadState(): ThemeState {
  const fallback: ThemeState = {
    scheme: "system",
    regime: "default",
    brandHex: DEFAULT_BRAND,
    accentHex: DEFAULT_ACCENT,
  };
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<ThemeState>;
    const scheme: ColorSchemeChoice =
      parsed.scheme === "light" ||
      parsed.scheme === "dark" ||
      parsed.scheme === "system"
        ? parsed.scheme
        : "system";
    const regime: AccessibilityRegime =
      parsed.regime === "hc" ||
      parsed.regime === "forced" ||
      parsed.regime === "default"
        ? parsed.regime
        : "default";
    const brandHex =
      typeof parsed.brandHex === "string" && parseKeyColor(parsed.brandHex)
        ? parsed.brandHex
        : DEFAULT_BRAND;
    const accentHex =
      typeof parsed.accentHex === "string" && parseKeyColor(parsed.accentHex)
        ? parsed.accentHex
        : DEFAULT_ACCENT;
    return { scheme, regime, brandHex, accentHex };
  } catch {
    return fallback;
  }
}

function saveState(state: ThemeState): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage failures in restricted contexts.
  }
}

function isEffectiveDark(scheme: ColorSchemeChoice): boolean {
  if (scheme === "dark") return true;
  if (scheme === "light") return false;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
}

function makeIndicatorGradient(brandHex: string, accentHex: string): string {
  const b = parseKeyColor(brandHex) ?? { hue: 288, chroma: 0.18 };
  const a = parseKeyColor(accentHex) ?? { hue: 221, chroma: 0.11 };
  const brandColor =
    b.chroma > 0.005 ? `oklch(0.6 ${b.chroma} ${b.hue})` : "oklch(0.55 0 0)";
  const accentColor =
    a.chroma > 0.005 ? `oklch(0.6 ${a.chroma} ${a.hue})` : "oklch(0.45 0 0)";
  return `linear-gradient(135deg, ${brandColor} 50%, ${accentColor} 50%)`;
}

export function isFocusRedirectedOutside(surface: HTMLElement): boolean {
  const active = document.activeElement;
  return (
    active !== null &&
    active !== document.body &&
    active !== document.documentElement &&
    !surface.contains(active)
  );
}

/**
 * Installs a non-stealing fallback focus-return listener for a native `[popover="auto"]`.
 * Lets the browser's native popover focus restoration run first; only runs `returnPolicy()`
 * when focus ended up stranded on `body` / `documentElement` / `null` after a non-light-dismiss
 * close (e.g., hidden invoker or WebKit mouse-open). Never steals focus back when a user
 * light-dismisses by clicking another control or empty page space, or opens another popover.
 */
export function bindPopoverFallbackReturn(
  popover: HTMLElement,
  returnPolicy: () => HTMLElement | null,
  onClosed?: () => void,
): () => void {
  let hadFocusInside = false;
  let lastCloseWasOutsidePointer = false;

  const onDocPointerDown = (ev: Event) => {
    let isOpen = false;
    try {
      isOpen = popover.matches(":popover-open");
    } catch {
      isOpen = !popover.hidden;
    }
    if (!isOpen) return;
    const target = ev.target as Node | null;
    lastCloseWasOutsidePointer = Boolean(target && !popover.contains(target));
  };

  const onDocKeyDown = (ev: KeyboardEvent) => {
    if (ev.key === "Escape") {
      lastCloseWasOutsidePointer = false;
    }
  };

  const onBeforeToggle = (ev: Event) => {
    const tEv = ev as ToggleEvent;
    if (tEv.newState === "open") {
      lastCloseWasOutsidePointer = false;
      hadFocusInside = false;
    } else if (tEv.newState === "closed") {
      const active = document.activeElement;
      hadFocusInside = Boolean(active && popover.contains(active));
    }
  };

  document.addEventListener("pointerdown", onDocPointerDown, true);
  document.addEventListener("keydown", onDocKeyDown, true);
  popover.addEventListener("beforetoggle", onBeforeToggle);

  const watcher = watchCloseRequest(
    popover,
    () => {
      const shouldRescue =
        !isFocusRedirectedOutside(popover) &&
        (hadFocusInside || !lastCloseWasOutsidePointer);
      hadFocusInside = false;
      lastCloseWasOutsidePointer = false;
      if (shouldRescue) {
        returnPolicy();
      }
      onClosed?.();
    },
    { listenEscapeFallback: false },
  );

  return () => {
    document.removeEventListener("pointerdown", onDocPointerDown, true);
    document.removeEventListener("keydown", onDocKeyDown, true);
    popover.removeEventListener("beforetoggle", onBeforeToggle);
    watcher.dispose();
  };
}

/**
 * Ensure <color-slider>'s internal shadow <input type="range"> carries an
 * accessible name and visible :focus-visible ring for keyboard & axe-core.
 * Also sets host `aria-label` so upcoming @design-axioms/color releases forward it directly.
 */
export function enhanceColorSliderA11y(
  slider: HTMLElement,
  label: string,
): void {
  if (!slider.hasAttribute("aria-label")) {
    slider.setAttribute("aria-label", label);
  }
  const sr = slider.shadowRoot;
  if (!sr) return;
  const input = sr.querySelector<HTMLInputElement>('input[type="range"]');
  if (input) {
    input.setAttribute("aria-label", label);
    input.style.outlineOffset = "4px";
  }
  if (
    !sr.adoptedStyleSheets.some(
      (s) =>
        s.cssRules.length === 1 &&
        s.cssRules[0]?.cssText.includes("focus-visible"),
    )
  ) {
    const focusSheet = new CSSStyleSheet();
    focusSheet.replaceSync(
      'input[type="range"]:focus-visible { outline: 2px solid currentColor; outline-offset: 4px; }',
    );
    sr.adoptedStyleSheets = [...sr.adoptedStyleSheets, focusSheet];
  }
}

export interface ThemeController {
  readonly theme: ReactiveTheme;
  getState(): Readonly<ThemeState>;
  isDark(): boolean;
  getSolvedOutput(): SolverOutput;
  setScheme(scheme: ColorSchemeChoice): void;
  setRegime(regime: AccessibilityRegime): void;
  setKeyColor(role: "brand" | "accent", hex: string): void;
  resetAll(): void;
  subscribe(listener: () => void): () => void;
  syncIndicator(el: HTMLElement): void;
  dispose(): void;
}

let singleton: ThemeController | null = null;

export function initSiteTheme(): ThemeController {
  if (singleton) return singleton;

  registerColorSlider();

  const state = loadState();
  const initialConfig: SolverConfig = {
    ...DEFAULT_CONFIG,
    options: {
      ...DEFAULT_CONFIG.options,
      selector: ":root",
    },
    keyColors: {
      ...DEFAULT_CONFIG.keyColors,
      brand: state.brandHex,
      accent: state.accentHex,
    },
  };

  const reactive = createReactiveTheme(initialConfig);
  let cachedOutput: SolverOutput = solve(reactive.getConfig());

  // Adopt the live solver stylesheet onto the document so updates re-solve instantaneously.
  document.adoptedStyleSheets = [
    ...document.adoptedStyleSheets,
    reactive.sheet,
  ];

  const listeners = new Set<() => void>();
  const indicators = new Set<HTMLElement>();
  const disposables: Array<() => void> = [];

  function applyDocumentState(): void {
    const root = document.documentElement;
    root.style.colorScheme =
      state.scheme === "system" ? "light dark" : state.scheme;
    root.classList.toggle("hc-simulate", state.regime === "hc");
    root.classList.toggle("fc-simulate", state.regime === "forced");
    root.dataset.themeScheme = state.scheme;
    root.dataset.themeRegime = state.regime;

    const grad = makeIndicatorGradient(state.brandHex, state.accentHex);
    for (const dot of indicators) {
      dot.style.background = grad;
    }
  }

  function notify(): void {
    saveState(state);
    applyDocumentState();
    for (const fn of listeners) fn();
  }

  // Listen for OS color-scheme switches when scheme === "system".
  const mql = window.matchMedia?.("(prefers-color-scheme: dark)");
  if (mql) {
    const onMedia = () => {
      if (state.scheme === "system") notify();
    };
    mql.addEventListener("change", onMedia);
    disposables.push(() => mql.removeEventListener("change", onMedia));
  }

  const controller: ThemeController = {
    theme: reactive,
    getState: () => ({ ...state }),
    isDark: () => isEffectiveDark(state.scheme),
    getSolvedOutput: () => cachedOutput,
    setScheme(scheme) {
      if (state.scheme === scheme) return;
      state.scheme = scheme;
      notify();
    },
    setRegime(regime) {
      if (state.regime === regime) return;
      state.regime = regime;
      notify();
    },
    setKeyColor(role, hex) {
      if (!parseKeyColor(hex)) return;
      if (role === "brand") state.brandHex = hex;
      else state.accentHex = hex;
      reactive.setKeyColor(role, hex);
      cachedOutput = solve(reactive.getConfig());
      notify();
    },
    resetAll() {
      state.scheme = "system";
      state.regime = "default";
      state.brandHex = DEFAULT_BRAND;
      state.accentHex = DEFAULT_ACCENT;
      reactive.setKeyColor("brand", DEFAULT_BRAND);
      reactive.setKeyColor("accent", DEFAULT_ACCENT);
      cachedOutput = solve(reactive.getConfig());
      notify();
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    syncIndicator(el) {
      indicators.add(el);
      el.style.background = makeIndicatorGradient(
        state.brandHex,
        state.accentHex,
      );
    },
    dispose() {
      for (const fn of disposables) fn();
      listeners.clear();
      indicators.clear();
    },
  };

  applyDocumentState();
  mountMastheadThemeControl(controller, disposables);

  singleton = controller;
  return controller;
}

function mountMastheadThemeControl(
  controller: ThemeController,
  disposables: Array<() => void>,
): void {
  const mount = document.querySelector<HTMLElement>("[data-theme-mount]");
  if (!mount) return;

  // 1. Trigger pill in masthead
  const wrap = document.createElement("div");
  wrap.className = "theme-control";

  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.id = "site-theme-trigger";
  trigger.className = "theme-pill surface-card text-high border-interactive";
  trigger.setAttribute("popovertarget", "site-theme-popover");
  trigger.title =
    "Theme controls (Brand, Accent, Light/Dark, High contrast, Forced colors)";

  const dot = document.createElement("span");
  dot.className = "theme-pill-dot";
  dot.setAttribute("aria-hidden", "true");
  controller.syncIndicator(dot);

  const labelSpan = document.createElement("span");
  labelSpan.className = "theme-pill-label";
  labelSpan.textContent = "Theme";

  const regimeTag = document.createElement("span");
  regimeTag.className = "theme-pill-tag mono";
  regimeTag.hidden = true;

  trigger.append(dot, labelSpan, regimeTag);

  // 2. Native popover panel
  const popover = document.createElement("div");
  popover.id = "site-theme-popover";
  popover.className = "theme-popover surface-card text-high border-interactive";
  popover.setAttribute("popover", "auto");
  popover.setAttribute("role", "region");
  popover.setAttribute("aria-label", "Site theme and accessibility controls");

  const header = document.createElement("div");
  header.className = "theme-popover-head border-decorative";
  const title = document.createElement("strong");
  title.textContent = "Theme & contrast";
  const resetBtn = document.createElement("button");
  resetBtn.type = "button";
  resetBtn.className = "theme-reset-btn text-subtle";
  resetBtn.textContent = "Reset";
  resetBtn.setAttribute("aria-disabled", "true");
  resetBtn.addEventListener("click", () => {
    if (resetBtn.getAttribute("aria-disabled") === "true") return;
    controller.resetAll();
  });
  header.append(title, resetBtn);
  popover.append(header);

  // Color channel panels (Brand + Accent)
  const channelUpdaters: Array<() => void> = [];

  for (const role of ["brand", "accent"] as const) {
    const details = document.createElement("details");
    details.className = "theme-channel border-decorative";
    details.setAttribute("name", "site-theme-channels");
    if (role === "brand") details.open = true;

    const summary = document.createElement("summary");
    summary.className = "theme-channel-summary";
    const chLabel = document.createElement("span");
    chLabel.className = "theme-channel-label";
    chLabel.textContent = role === "brand" ? "Brand" : "Accent";
    const chDot = document.createElement("span");
    chDot.className = "theme-channel-dot";
    chDot.setAttribute("aria-hidden", "true");
    const chHex = document.createElement("span");
    chHex.className = "theme-channel-hex mono text-subtle";
    summary.append(chLabel, chDot, chHex);

    const body = document.createElement("div");
    body.className = "theme-channel-body";

    const hueRow = document.createElement("div");
    hueRow.className = "theme-slider-row";
    const hueName = document.createElement("span");
    hueName.className = "theme-slider-caption text-subtle";
    hueName.textContent = "Hue";
    const prefix = role === "brand" ? "Brand" : "Accent";
    const hueSlider = document.createElement("color-slider");
    hueSlider.setAttribute("type", "hue");
    hueSlider.setAttribute("aria-label", `${prefix} hue`);
    hueSlider.setAttribute("landmarks", LANDMARKS_JSON);
    const hueVal = document.createElement("span");
    hueVal.className = "theme-slider-val mono text-subtle";
    hueRow.append(hueName, hueSlider, hueVal);

    const chromaRow = document.createElement("div");
    chromaRow.className = "theme-slider-row";
    const chromaName = document.createElement("span");
    chromaName.className = "theme-slider-caption text-subtle";
    chromaName.textContent = "Chroma";
    const chromaSlider = document.createElement("color-slider");
    chromaSlider.setAttribute("type", "chroma");
    chromaSlider.setAttribute("aria-label", `${prefix} chroma`);
    chromaSlider.setAttribute("min", "0");
    chromaSlider.setAttribute("max", "0.28");
    chromaSlider.setAttribute("step", "0.005");
    const chromaVal = document.createElement("span");
    chromaVal.className = "theme-slider-val mono text-subtle";
    chromaRow.append(chromaName, chromaSlider, chromaVal);

    const presetsRow = document.createElement("div");
    presetsRow.className = "theme-presets";
    const presetButtons: Array<{ btn: HTMLButtonElement; hex: string }> = [];
    for (const preset of PRESETS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "theme-preset-btn surface-workspace text-strong border-decorative";
      const pDot = document.createElement("span");
      pDot.className = "theme-preset-dot";
      pDot.setAttribute("aria-hidden", "true");
      pDot.style.background = preset.hex;
      const pText = document.createElement("span");
      pText.textContent = preset.name;
      btn.append(pDot, pText);
      btn.addEventListener("click", () =>
        controller.setKeyColor(role, preset.hex),
      );
      presetsRow.append(btn);
      presetButtons.push({ btn, hex: preset.hex });
    }

    body.append(hueRow, chromaRow, presetsRow);
    details.append(summary, body);
    popover.append(details);

    // Wire sliders after connected
    let localHue = 288;
    let localChroma = 0.18;

    hueSlider.addEventListener("input", (e) => {
      const detail = (e as unknown as CustomEvent<{ value: number }>).detail;
      if (!detail) return;
      localHue = detail.value;
      const chromaToUse = localChroma < 0.01 ? 0.14 : localChroma;
      localChroma = chromaToUse;
      controller.setKeyColor(role, formatOklchHex(0.6, localChroma, localHue));
    });

    hueSlider.addEventListener("landmark-click", (e) => {
      const detail = (e as unknown as CustomEvent<{ name?: string }>).detail;
      const match = PRESETS.find((p) => p.name === detail?.name);
      if (match) controller.setKeyColor(role, match.hex);
    });

    chromaSlider.addEventListener("input", (e) => {
      const detail = (e as unknown as CustomEvent<{ value: number }>).detail;
      if (!detail) return;
      localChroma = detail.value;
      const hex =
        localChroma <= 0.002
          ? "#808080"
          : formatOklchHex(0.6, localChroma, localHue);
      controller.setKeyColor(role, hex);
    });

    const updateChannel = () => {
      const st = controller.getState();
      const hex = role === "brand" ? st.brandHex : st.accentHex;
      const parsed = parseKeyColor(hex) ?? { hue: 0, chroma: 0 };
      if (parsed.chroma > 0.005) localHue = parsed.hue;
      localChroma = parsed.chroma;

      chHex.textContent = hex.toLowerCase();
      chDot.style.background =
        parsed.chroma > 0.005
          ? `oklch(0.6 ${parsed.chroma} ${parsed.hue})`
          : "oklch(0.55 0 0)";

      hueSlider.setAttribute("value", String(Math.round(localHue)));
      hueSlider.setAttribute("hue", String(localHue));
      hueSlider.setAttribute("chroma", String(localChroma));
      hueVal.textContent = `${Math.round(localHue)}\u00b0`;

      chromaSlider.setAttribute("value", String(localChroma.toFixed(3)));
      chromaSlider.setAttribute("hue", String(localHue));
      chromaSlider.setAttribute("chroma", String(localChroma));
      chromaVal.textContent = localChroma.toFixed(2);

      for (const { btn, hex: pHex } of presetButtons) {
        const active = pHex.toLowerCase() === hex.toLowerCase();
        btn.setAttribute("aria-pressed", String(active));
      }
    };

    channelUpdaters.push(updateChannel);

    // Defer shadow-root a11y enhancement one microtask after append so connectedCallback runs.
    queueMicrotask(() => {
      const prefix = role === "brand" ? "Brand" : "Accent";
      enhanceColorSliderA11y(hueSlider, `${prefix} hue`);
      enhanceColorSliderA11y(chromaSlider, `${prefix} chroma`);
    });
  }

  // Appearance & Accessibility Regime rows
  const controlsSection = document.createElement("div");
  controlsSection.className = "theme-modes border-decorative";

  const schemeRow = document.createElement("div");
  schemeRow.className = "theme-mode-group";
  const schemeLabel = document.createElement("span");
  schemeLabel.className = "theme-mode-label text-subtle";
  schemeLabel.textContent = "Light / Dark";
  const schemeBtnsWrap = document.createElement("div");
  schemeBtnsWrap.className = "segmented";
  schemeBtnsWrap.setAttribute("role", "group");
  schemeBtnsWrap.setAttribute("aria-label", "Color scheme");

  const schemeOptions: ReadonlyArray<{ id: ColorSchemeChoice; label: string }> =
    [
      { id: "system", label: "System" },
      { id: "light", label: "Light" },
      { id: "dark", label: "Dark" },
    ];
  const schemeBtns = new Map<ColorSchemeChoice, HTMLButtonElement>();
  for (const opt of schemeOptions) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "seg-btn";
    btn.textContent = opt.label;
    btn.addEventListener("click", () => controller.setScheme(opt.id));
    schemeBtns.set(opt.id, btn);
    schemeBtnsWrap.append(btn);
  }
  schemeRow.append(schemeLabel, schemeBtnsWrap);

  const regimeRow = document.createElement("div");
  regimeRow.className = "theme-mode-group";
  const regimeLabel = document.createElement("span");
  regimeLabel.className = "theme-mode-label text-subtle";
  regimeLabel.textContent = "Contrast regime";
  const regimeBtnsWrap = document.createElement("div");
  regimeBtnsWrap.className = "segmented";
  regimeBtnsWrap.setAttribute("role", "group");
  regimeBtnsWrap.setAttribute("aria-label", "Contrast regime");

  const regimeOptions: ReadonlyArray<{
    id: AccessibilityRegime;
    label: string;
  }> = [
    { id: "default", label: "Default" },
    { id: "hc", label: "High contrast" },
    { id: "forced", label: "Forced colors" },
  ];
  const regimeBtns = new Map<AccessibilityRegime, HTMLButtonElement>();
  for (const opt of regimeOptions) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "seg-btn";
    btn.textContent = opt.label;
    btn.addEventListener("click", () => controller.setRegime(opt.id));
    regimeBtns.set(opt.id, btn);
    regimeBtnsWrap.append(btn);
  }
  regimeRow.append(regimeLabel, regimeBtnsWrap);

  const regimeNote = document.createElement("p");
  regimeNote.className = "theme-regime-note text-subtle";
  setRichText(
    regimeNote,
    "Re-solves the entire site via `@design-axioms/color` — including `hc-simulate` and `fc-simulate`.",
  );

  controlsSection.append(schemeRow, regimeRow, regimeNote);
  popover.append(controlsSection);

  wrap.append(trigger, popover);
  mount.replaceChildren(wrap);

  // Focus return on close (remember whichever button opened the popover)
  let lastInvoker: HTMLElement = trigger;
  const onDocClick = (e: Event) => {
    const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
      '[popovertarget="site-theme-popover"]',
    );
    if (target) lastInvoker = target;
  };
  document.addEventListener("click", onDocClick, true);
  disposables.push(() =>
    document.removeEventListener("click", onDocClick, true),
  );

  const returnThemeFocus = createReturnPolicy(
    [
      {
        kind: "resolve",
        resolve: () => (lastInvoker.isConnected ? lastInvoker : null),
      },
      { kind: "invokerIfConnected", element: trigger },
    ],
    {
      yieldIfRedirected: () => isFocusRedirectedOutside(popover),
    },
  );

  disposables.push(bindPopoverFallbackReturn(popover, returnThemeFocus));

  // Sync UI with state
  const syncUI = () => {
    const st = controller.getState();
    for (const fn of channelUpdaters) fn();
    for (const [id, btn] of schemeBtns.entries()) {
      btn.setAttribute("aria-pressed", String(st.scheme === id));
    }
    for (const [id, btn] of regimeBtns.entries()) {
      btn.setAttribute("aria-pressed", String(st.regime === id));
    }
    const modified =
      st.scheme !== "system" ||
      st.regime !== "default" ||
      st.brandHex.toLowerCase() !== DEFAULT_BRAND.toLowerCase() ||
      st.accentHex.toLowerCase() !== DEFAULT_ACCENT.toLowerCase();
    resetBtn.setAttribute("aria-disabled", String(!modified));

    if (st.regime === "hc") {
      regimeTag.hidden = false;
      regimeTag.textContent = "HC";
    } else if (st.regime === "forced") {
      regimeTag.hidden = false;
      regimeTag.textContent = "FC";
    } else {
      regimeTag.hidden = true;
      regimeTag.textContent = "";
    }
  };

  syncUI();
  disposables.push(controller.subscribe(syncUI));
}
