/**
 * Lazy browser bundle for Color interactive instruments (`<axm-surface-tile>`,
 * `<axm-surface-map>`, `<axm-taper-curve>`, `<axm-preferences-preview>`,
 * `<axm-validity-grid>`, `<axm-palette-grid>`).
 *
 * Loaded only on `/color/**` pages that contain interactive Color specimens.
 */
import { defineColorInstruments } from "@design-axioms/color-ui/instruments";
import { initSiteTheme } from "./theme.ts";

initSiteTheme();
defineColorInstruments();
