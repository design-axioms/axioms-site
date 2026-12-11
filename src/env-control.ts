/**
 * Lazy `#theme-menu` Environment Control module for `/` and `/why/`.
 *
 * Dynamically imported by Typebook's `reader.js` on the first `beforetoggle`
 * open of `#theme-menu`, mounting Brand & Accent Light-DOM sliders, presets,
 * Contrast simulation radios (`Default` / `High contrast` / `Forced colors`),
 * and an accessible `aria-disabled` `Reset` button right below Typebook's
 * native `Light / Dark / System` radio fieldset.
 */
import { formatOklchHex, parseKeyColor } from "@design-axioms/color/browser";
import { initSiteTheme, type AccessibilityRegime } from "./theme.ts";

interface PresetColor {
  readonly label: string;
  readonly hex: string;
}

const PRESETS: readonly PresetColor[] = [
  { label: "Neutral", hex: "#808080" },
  { label: "Violet", hex: "#6e56cf" },
  { label: "Teal", hex: "#0891b2" },
  { label: "Green", hex: "#22c55e" },
  { label: "Amber", hex: "#eab308" },
  { label: "Red", hex: "#ef4444" },
];

const HUE_LANDMARKS: ReadonlyArray<readonly [string, string]> = [
  ["29", "Red"],
  ["86", "Amber"],
  ["142", "Green"],
  ["221", "Teal"],
  ["288", "Violet"],
];

const REGIMES: ReadonlyArray<readonly [AccessibilityRegime, string]> = [
  ["default", "Default"],
  ["hc", "High contrast"],
  ["forced", "Forced colors"],
];

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs?: Record<string, string>,
  ...children: Array<Node | string>
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (attrs) {
    for (const [key, value] of Object.entries(attrs)) {
      node.setAttribute(key, value);
    }
  }
  node.append(...children);
  return node;
}

export function mountEnvironmentControl(slot: HTMLElement): void {
  if (slot.dataset.axmEnvMounted === "true") return;
  slot.dataset.axmEnvMounted = "true";

  const controller = initSiteTheme();

  const root = el("div", {
    class: "axm-env-controls",
    id: "axm-environment-controls",
  });

  // Header row: heading + always-visible aria-disabled Reset button
  const head = el("div", { class: "theme-popover-head border-decorative" });
  const heading = el(
    "h2",
    { class: "theme-popover-title", id: "site-theme-title" },
    "Atmosphere & contrast",
  );
  const resetBtn = el(
    "button",
    {
      type: "button",
      id: "site-theme-reset",
      class: "theme-reset-btn text-subtle",
      "aria-disabled": "true",
    },
    "Reset",
  );
  head.append(heading, resetBtn);

  const resetStatus = el("p", {
    id: "site-theme-reset-status",
    class: "sr-only",
    role: "status",
    "aria-live": "polite",
  });

  resetBtn.addEventListener("click", () => {
    if (resetBtn.getAttribute("aria-disabled") === "true") {
      resetStatus.textContent = "Theme is already at defaults.";
      return;
    }
    controller.resetAll();
    resetStatus.textContent = "Theme reset to defaults.";
  });

  const datalist = el("datalist", { id: "site-hue-landmarks" });
  for (const [value, label] of HUE_LANDMARKS) {
    datalist.append(el("option", { value, label }));
  }

  root.append(head, resetStatus, datalist);

  const channelUpdaters: Array<() => void> = [];

  for (const role of ["brand", "accent"] as const) {
    const title = role === "brand" ? "Brand" : "Accent";
    const defaultHue = role === "brand" ? 288 : 221;
    const defaultChroma = role === "brand" ? 0.18 : 0.11;
    let localHue = defaultHue;
    let localChroma = defaultChroma;

    const details = el("details", {
      class: "theme-channel border-decorative",
    });
    if (role === "brand") details.open = true;

    const chDot = el("span", {
      class: "theme-channel-dot",
      id: `site-${role}-dot`,
      "aria-hidden": "true",
    });
    const chHex = el(
      "span",
      {
        class: "mono text-subtle theme-channel-hex",
        id: `site-${role}-hex`,
      },
      role === "brand" ? "#6e56cf" : "#0891b2",
    );
    const summary = el(
      "summary",
      { class: "theme-channel-summary" },
      chDot,
      el("span", {}, title),
      chHex,
    );

    const body = el("div", { class: "theme-channel-body" });

    // Hue slider row
    const hueId = `site-${role}-hue`;
    const hueInput = el("input", {
      id: hueId,
      type: "range",
      class: "axm-color-slider",
      "data-channel": "hue",
      min: "0",
      max: "360",
      step: "1",
      value: String(defaultHue),
      list: "site-hue-landmarks",
      "aria-label": `${title} hue`,
      autocomplete: "off",
    });
    const hueVal = el(
      "span",
      {
        class: "mono text-subtle theme-slider-val",
        id: `site-${role}-hue-val`,
      },
      `${defaultHue}\u00b0`,
    );
    const hueRow = el(
      "div",
      { class: "theme-slider-row" },
      el(
        "label",
        { for: hueId, class: "theme-slider-caption text-subtle" },
        "Hue",
      ),
      hueInput,
      hueVal,
    );

    // Chroma slider row
    const chromaId = `site-${role}-chroma`;
    const chromaInput = el("input", {
      id: chromaId,
      type: "range",
      class: "axm-color-slider",
      "data-channel": "chroma",
      min: "0",
      max: "0.3",
      step: "0.005",
      value: defaultChroma.toFixed(3),
      "aria-label": `${title} chroma`,
      autocomplete: "off",
    });
    const chromaVal = el(
      "span",
      {
        class: "mono text-subtle theme-slider-val",
        id: `site-${role}-chroma-val`,
      },
      defaultChroma.toFixed(2),
    );
    const chromaRow = el(
      "div",
      { class: "theme-slider-row" },
      el(
        "label",
        { for: chromaId, class: "theme-slider-caption text-subtle" },
        "Chroma",
      ),
      chromaInput,
      chromaVal,
    );

    // Preset chips
    const presetsWrap = el("div", {
      class: "theme-presets",
      role: "group",
      "aria-label": `${title} presets`,
    });
    const presetButtons: HTMLButtonElement[] = [];
    for (const preset of PRESETS) {
      const dot = el("span", {
        class: "theme-preset-dot",
        "aria-hidden": "true",
      });
      dot.style.background = preset.hex;
      const btn = el(
        "button",
        {
          type: "button",
          class:
            "theme-preset-btn surface-workspace text-high border-interactive",
          "data-theme-preset": role,
          "data-preset-hex": preset.hex,
          "aria-pressed": "false",
        },
        dot,
        preset.label,
      );
      btn.addEventListener("click", () => {
        controller.setKeyColor(role, preset.hex);
      });
      presetButtons.push(btn);
      presetsWrap.append(btn);
    }

    hueInput.addEventListener("input", () => {
      localHue = Number(hueInput.value);
      if (localChroma < 0.01) localChroma = 0.14;
      controller.setKeyColor(role, formatOklchHex(0.6, localChroma, localHue));
    });

    chromaInput.addEventListener("input", () => {
      localChroma = Number(chromaInput.value);
      const hex =
        localChroma <= 0.002
          ? "#808080"
          : formatOklchHex(0.6, localChroma, localHue);
      controller.setKeyColor(role, hex);
    });

    body.append(hueRow, chromaRow, presetsWrap);
    details.append(summary, body);
    root.append(details);

    channelUpdaters.push(() => {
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

      hueInput.value = String(Math.round(localHue));
      hueInput.style.setProperty("--hue", String(localHue));
      hueInput.style.setProperty("--chroma", String(localChroma));
      hueVal.textContent = `${Math.round(localHue)}\u00b0`;

      chromaInput.value = localChroma.toFixed(3);
      chromaInput.style.setProperty("--hue", String(localHue));
      chromaInput.style.setProperty("--chroma", String(localChroma));
      chromaVal.textContent = localChroma.toFixed(2);

      for (const btn of presetButtons) {
        const pHex = btn.dataset.presetHex ?? "";
        btn.setAttribute(
          "aria-pressed",
          String(pHex.toLowerCase() === hex.toLowerCase()),
        );
      }
    });
  }

  // Contrast simulation radios (Default / High contrast / Forced colors)
  const modesWrap = el("div", { class: "theme-modes" });
  const regimeGroup = el("div", { class: "theme-mode-group" });
  regimeGroup.append(
    el(
      "span",
      { class: "theme-mode-label text-subtle", "aria-hidden": "true" },
      "Contrast",
    ),
  );
  const regimeFieldset = el("fieldset", {
    class: "segmented radio-segmented",
  });
  regimeFieldset.append(el("legend", { class: "sr-only" }, "Contrast"));
  const regimeRadios: HTMLInputElement[] = [];
  for (const [value, label] of REGIMES) {
    const input = el("input", {
      type: "radio",
      name: "site-regime",
      value,
      autocomplete: "off",
    });
    if (value === "default") input.checked = true;
    input.addEventListener("change", () => {
      if (input.checked) controller.setRegime(value);
    });
    regimeRadios.push(input);
    regimeFieldset.append(
      el("label", { class: "seg-radio" }, input, el("span", {}, label)),
    );
  }
  regimeGroup.append(regimeFieldset);

  const regimeNote = el(
    "p",
    { class: "theme-regime-note text-subtle" },
    el("strong", {}, "High contrast"),
    " and ",
    el("strong", {}, "Forced colors"),
    " preview solver-generated ",
    el("code", {}, "hc-simulate"),
    " and ",
    el("code", {}, "fc-simulate"),
    " classes alongside OS media queries.",
  );

  modesWrap.append(regimeGroup, regimeNote);
  root.append(modesWrap);
  slot.replaceChildren(root);

  const syncUI = () => {
    const st = controller.getState();
    for (const fn of channelUpdaters) fn();
    for (const radio of regimeRadios) {
      radio.checked = radio.value === st.regime;
    }
    resetBtn.setAttribute("aria-disabled", String(!controller.isModified()));
  };

  syncUI();
  controller.subscribe(syncUI);
}

export default mountEnvironmentControl;
