/**
 * Lazy `#theme-menu` Environment Control entry for `/` and `/why/`.
 *
 * Delegates to `@design-axioms/color-ui/theme-popover`'s Light-DOM Lit
 * `<axm-theme-popover>` wired to the site's singleton `ReactiveThemeController`.
 */
import { mountEnvironmentControl as mountColorPopover } from "@design-axioms/color-ui/theme-popover";
import { initSiteTheme } from "./theme.ts";

export function mountEnvironmentControl(slot: HTMLElement): void {
  mountColorPopover(slot, { controller: initSiteTheme() });
}

export default mountEnvironmentControl;
