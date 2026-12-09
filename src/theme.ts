/**
 * Shared live Theme runtime for all 3 pages.
 *
 * Binds directly to the authored HTML `<dialog id="site-theme-popover" popover="auto">`,
 * light-DOM `<input type="range" class="axm-color-slider">` controls, and native
 * `<input type="radio">` scheme/regime selectors — zero Shadow DOM custom elements
 * and zero focus-return shims.
 */
import {
  DEFAULT_CONFIG,
  createReactiveTheme,
  formatOklchHex,
  parseKeyColor,
  solve,
  type ReactiveTheme,
  type SolverConfig,
  type SolverOutput,
} from "@design-axioms/color/browser";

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
  bindMastheadThemeControl(controller, disposables);

  singleton = controller;
  return controller;
}

function bindMastheadThemeControl(
  controller: ThemeController,
  disposables: Array<() => void>,
): void {
  const popover = document.getElementById("site-theme-popover");
  if (!popover) return;

  const pillDot = document.getElementById("site-theme-dot");
  if (pillDot) controller.syncIndicator(pillDot);
  const regimeTag = document.getElementById("site-theme-tag");
  const resetBtn = document.getElementById(
    "site-theme-reset",
  ) as HTMLButtonElement | null;
  const resetStatus = document.getElementById("site-theme-reset-status");

  if (resetBtn) {
    const onReset = () => {
      if (resetBtn.getAttribute("aria-disabled") === "true") {
        if (resetStatus)
          resetStatus.textContent = "Theme is already at defaults.";
        return;
      }
      controller.resetAll();
      if (resetStatus) resetStatus.textContent = "Theme reset to defaults.";
    };
    resetBtn.addEventListener("click", onReset);
    disposables.push(() => resetBtn.removeEventListener("click", onReset));
  }

  const channelUpdaters: Array<() => void> = [];

  for (const role of ["brand", "accent"] as const) {
    const hueInput = document.getElementById(
      `site-${role}-hue`,
    ) as HTMLInputElement | null;
    const chromaInput = document.getElementById(
      `site-${role}-chroma`,
    ) as HTMLInputElement | null;
    const hueVal = document.getElementById(`site-${role}-hue-val`);
    const chromaVal = document.getElementById(`site-${role}-chroma-val`);
    const chDot = document.getElementById(`site-${role}-dot`);
    const chHex = document.getElementById(`site-${role}-hex`);
    const presetButtons = [
      ...popover.querySelectorAll<HTMLButtonElement>(
        `[data-theme-preset="${role}"]`,
      ),
    ];

    let localHue = role === "brand" ? 288 : 221;
    let localChroma = role === "brand" ? 0.18 : 0.11;

    if (hueInput) {
      const onHue = () => {
        localHue = Number(hueInput.value);
        if (localChroma < 0.01) localChroma = 0.14;
        controller.setKeyColor(
          role,
          formatOklchHex(0.6, localChroma, localHue),
        );
      };
      hueInput.addEventListener("input", onHue);
      disposables.push(() => hueInput.removeEventListener("input", onHue));
    }

    if (chromaInput) {
      const onChroma = () => {
        localChroma = Number(chromaInput.value);
        const hex =
          localChroma <= 0.002
            ? "#808080"
            : formatOklchHex(0.6, localChroma, localHue);
        controller.setKeyColor(role, hex);
      };
      chromaInput.addEventListener("input", onChroma);
      disposables.push(() =>
        chromaInput.removeEventListener("input", onChroma),
      );
    }

    for (const btn of presetButtons) {
      const hex = btn.dataset.presetHex;
      if (!hex) continue;
      const onPreset = () => controller.setKeyColor(role, hex);
      btn.addEventListener("click", onPreset);
      disposables.push(() => btn.removeEventListener("click", onPreset));
    }

    channelUpdaters.push(() => {
      const st = controller.getState();
      const hex = role === "brand" ? st.brandHex : st.accentHex;
      const parsed = parseKeyColor(hex) ?? { hue: 0, chroma: 0 };
      if (parsed.chroma > 0.005) localHue = parsed.hue;
      localChroma = parsed.chroma;

      if (chHex) chHex.textContent = hex.toLowerCase();
      if (chDot) {
        chDot.style.background =
          parsed.chroma > 0.005
            ? `oklch(0.6 ${parsed.chroma} ${parsed.hue})`
            : "oklch(0.55 0 0)";
      }

      if (hueInput) {
        hueInput.value = String(Math.round(localHue));
        hueInput.style.setProperty("--hue", String(localHue));
        hueInput.style.setProperty("--chroma", String(localChroma));
      }
      if (hueVal) hueVal.textContent = `${Math.round(localHue)}\u00b0`;

      if (chromaInput) {
        chromaInput.value = localChroma.toFixed(3);
        chromaInput.style.setProperty("--hue", String(localHue));
        chromaInput.style.setProperty("--chroma", String(localChroma));
      }
      if (chromaVal) chromaVal.textContent = localChroma.toFixed(2);

      for (const btn of presetButtons) {
        const pHex = btn.dataset.presetHex ?? "";
        btn.setAttribute(
          "aria-pressed",
          String(pHex.toLowerCase() === hex.toLowerCase()),
        );
      }
    });
  }

  // Native <input type="radio"> groups for Light/Dark and Contrast regime
  const schemeRadios = [
    ...popover.querySelectorAll<HTMLInputElement>('input[name="site-scheme"]'),
  ];
  const regimeRadios = [
    ...popover.querySelectorAll<HTMLInputElement>('input[name="site-regime"]'),
  ];

  for (const radio of schemeRadios) {
    const onScheme = () => {
      if (radio.checked) {
        controller.setScheme(radio.value as ColorSchemeChoice);
      }
    };
    radio.addEventListener("change", onScheme);
    disposables.push(() => radio.removeEventListener("change", onScheme));
  }

  for (const radio of regimeRadios) {
    const onRegime = () => {
      if (radio.checked) {
        controller.setRegime(radio.value as AccessibilityRegime);
      }
    };
    radio.addEventListener("change", onRegime);
    disposables.push(() => radio.removeEventListener("change", onRegime));
  }

  const syncUI = () => {
    const st = controller.getState();
    for (const fn of channelUpdaters) fn();
    for (const radio of schemeRadios) {
      radio.checked = radio.value === st.scheme;
    }
    for (const radio of regimeRadios) {
      radio.checked = radio.value === st.regime;
    }
    const modified =
      st.scheme !== "system" ||
      st.regime !== "default" ||
      st.brandHex.toLowerCase() !== DEFAULT_BRAND.toLowerCase() ||
      st.accentHex.toLowerCase() !== DEFAULT_ACCENT.toLowerCase();
    resetBtn?.setAttribute("aria-disabled", String(!modified));

    if (regimeTag) {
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
    }
  };

  // Sync radios cleanly on bfcache restoration
  const onPageShow = () => syncUI();
  window.addEventListener("pageshow", onPageShow);
  disposables.push(() => window.removeEventListener("pageshow", onPageShow));

  syncUI();
  disposables.push(controller.subscribe(syncUI));
}
