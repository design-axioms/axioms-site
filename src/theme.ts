/**
 * Lazy `@design-axioms/color/browser` ReactiveTheme runtime.
 *
 * Loaded on demand only when `#theme-menu` opens on pages with live color
 * specimens (`/`, `/why/`) or when `sessionStorage` holds custom Brand/Accent
 * values. Emits inside `@layer axm.*` so Typebook's `axm.typebook.base`
 * `color-scheme` rules and `axm.regimes` preference queries keep exact cascade
 * priority.
 */
import {
  DEFAULT_CONFIG,
  contrastForPair,
  createReactiveTheme,
  formatOklchHex,
  parseKeyColor,
  solve,
  type ReactiveTheme,
  type SolverConfig,
  type SolverOutput,
} from "@design-axioms/color/browser";
import {
  getSiteThemeStore,
  type AccessibilityRegime,
  type ColorSchemeChoice,
  type SiteThemeStore,
  type ThemeState,
} from "./theme-state.ts";

export { contrastForPair, formatOklchHex, parseKeyColor };
export type { AccessibilityRegime, ColorSchemeChoice, ThemeState };

export interface ThemeController extends SiteThemeStore {
  readonly theme: ReactiveTheme;
  getSolvedOutput(): SolverOutput;
}

declare global {
  interface Window {
    __axmReactiveThemeController?: ThemeController;
  }
}

// `@design-axioms/color@0.1.0-alpha.2`'s `createReactiveTheme` forwards `config.options`
// directly into `generateCSS`, though its `SolverConfig["options"]` type omits `layer`
// and the simulation-class options.
interface LayeredReactiveConfig extends SolverConfig {
  readonly options?: SolverConfig["options"] & {
    readonly layer?: string;
    readonly highContrastSimulationClass?: string;
    readonly forcedColorsSimulationClass?: string;
  };
}

function buildConfig(brandHex: string, accentHex: string): SolverConfig {
  const { surfaces } = DEFAULT_CONFIG;
  const config: LayeredReactiveConfig = {
    ...DEFAULT_CONFIG,
    surfaces: {
      ...surfaces,
      page: { ...surfaces.page, card: 2 },
    },
    options: {
      ...DEFAULT_CONFIG.options,
      selector: ":root",
      layer: "axm",
      highContrastSimulationClass: "hc-simulate",
      forcedColorsSimulationClass: "fc-simulate",
    },
    keyColors: {
      ...DEFAULT_CONFIG.keyColors,
      brand: brandHex,
      accent: accentHex,
    },
  };
  return config;
}

export function initSiteTheme(): ThemeController {
  if (window.__axmReactiveThemeController) {
    return window.__axmReactiveThemeController;
  }

  const store = getSiteThemeStore();
  const initial = store.getState();
  const reactive = createReactiveTheme(
    buildConfig(initial.brandHex, initial.accentHex),
  );
  let lastBrand = initial.brandHex;
  let lastAccent = initial.accentHex;
  let cachedOutput: SolverOutput | null = null;

  if (!document.adoptedStyleSheets.includes(reactive.sheet)) {
    document.adoptedStyleSheets = [
      ...document.adoptedStyleSheets,
      reactive.sheet,
    ];
  }

  const syncReactive = () => {
    const st = store.getState();
    let changed = false;
    if (st.brandHex !== lastBrand && parseKeyColor(st.brandHex)) {
      lastBrand = st.brandHex;
      reactive.setKeyColor("brand", st.brandHex);
      changed = true;
    }
    if (st.accentHex !== lastAccent && parseKeyColor(st.accentHex)) {
      lastAccent = st.accentHex;
      reactive.setKeyColor("accent", st.accentHex);
      changed = true;
    }
    if (changed) cachedOutput = null;
  };

  const unsubscribe = store.subscribe(syncReactive);

  const controller: ThemeController = {
    theme: reactive,
    getState: () => store.getState(),
    isDark: () => store.isDark(),
    hasCustomKeyColors: () => store.hasCustomKeyColors(),
    isModified: () => store.isModified(),
    getSolvedOutput() {
      cachedOutput ??= solve(reactive.getConfig());
      return cachedOutput;
    },
    setScheme: (scheme) => store.setScheme(scheme),
    setRegime: (regime) => store.setRegime(regime),
    setKeyColor(role, hex) {
      if (!parseKeyColor(hex)) return;
      store.setKeyColor(role, hex);
    },
    resetAll: () => store.resetAll(),
    subscribe: (listener) => store.subscribe(listener),
    dispose() {
      unsubscribe();
      if (window.__axmReactiveThemeController === controller) {
        delete window.__axmReactiveThemeController;
      }
    },
  };

  window.__axmReactiveThemeController = controller;
  return controller;
}
