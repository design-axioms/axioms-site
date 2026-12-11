/**
 * Lazy `@design-axioms/color/browser` ReactiveTheme runtime.
 *
 * Delegates to `@design-axioms/color-ui/theme-controller` configured with
 * `card: 2` and `@layer axm.*` so editorial cards and live Atmosphere controls
 * share one singleton `ReactiveTheme` stylesheet.
 */
import {
  DEFAULT_CONFIG,
  contrastForPair,
  formatOklchHex,
  parseKeyColor,
} from "@design-axioms/color/browser";
import {
  initReactiveThemeController,
  type AccessibilityRegime,
  type ColorSchemeChoice,
  type ReactiveThemeController,
  type ThemeState,
} from "@design-axioms/color-ui/theme-controller";

export { contrastForPair, formatOklchHex, parseKeyColor };
export type {
  AccessibilityRegime,
  ColorSchemeChoice,
  ReactiveThemeController as ThemeController,
  ThemeState,
};

export function initSiteTheme(): ReactiveThemeController {
  const { surfaces } = DEFAULT_CONFIG;
  return initReactiveThemeController({
    baseConfig: {
      ...DEFAULT_CONFIG,
      surfaces: {
        ...surfaces,
        page: { ...surfaces.page, card: 2 },
      },
    },
    selector: ":root",
    layer: "axm",
  });
}
