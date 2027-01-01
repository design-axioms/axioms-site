/**
 * Lazy `#theme-menu` Environment Control entry for `/` and `/why/`.
 *
 * Delegates to `@design-axioms/instruments/theme`'s Light-DOM Lit
 * `<axm-theme-popover>` wired to the site's singleton `ReactiveThemeController`.
 */
import { mountEnvironmentControl as mountThemePopover } from "@design-axioms/instruments/theme";
import { initSiteTheme } from "./theme.ts";

export function mountEnvironmentControl(slot: HTMLElement): void {
  mountThemePopover(slot, { controller: initSiteTheme() });
}

export default mountEnvironmentControl;
