/**
 * Parent controller for the `/elements/` HTML lab.
 *
 * Adapts the homepage's 4 lenses (`As seen`, `Structure`, `Focus`, `Agent`),
 * width dial, and site Theme store to control and observe the real same-origin
 * iframe specimen at `/elements/specimen/index.html`.
 */
import { defineAxiomaticLayout } from "@design-axioms/layout";
import { defineAxiomaticScroll } from "@design-axioms/layout/scroll";
import { getThemeStore } from "@design-axioms/instruments/theme-store";
import { HIGHLIGHTED_SNIPPETS } from "./snippets.generated.ts";
import { renderHighlightedSnippet } from "./tokens.ts";
import {
  createKeycapButton,
  createPlatformDismissButtons,
  createProofActionButton,
  preserveNativeEscape,
} from "./proof-controls.ts";
import type {
  SpecimenCommandMessage,
  SpecimenStateMessage,
} from "./elements-specimen.ts";

defineAxiomaticLayout();
defineAxiomaticScroll();

const siteTheme = getThemeStore();
if (siteTheme.hasCustomKeyColors()) {
  void import("./theme.ts").then(({ initSiteTheme }) => {
    initSiteTheme();
  });
}

function req<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing #${id}`);
  return el as T;
}

const iframe = req<HTMLIFrameElement>("elements-specimen-frame");
const frameShell = req<HTMLDivElement>("elements-frame-shell");
const widthRange = req<HTMLInputElement>("elements-width-range");
const widthNumber = req<HTMLInputElement>("elements-width-number");
const traceSentence = req<HTMLParagraphElement>("elements-trace-sentence");
const traceFocus = req<HTMLElement>("elements-trace-focus");
const traceShowing = req<HTMLElement>("elements-trace-showing");
const traceStates = req<HTMLElement>("elements-trace-states");
const traceEvent = req<HTMLElement>("elements-trace-event");
const traceRow = req<HTMLElement>("elements-trace-row");

const lensRadios = [
  ...document.querySelectorAll<HTMLInputElement>('input[name="el-lens"]'),
];
const countRadios = [
  ...document.querySelectorAll<HTMLInputElement>('input[name="el-rows"]'),
];
const cornerRadios = [
  ...document.querySelectorAll<HTMLInputElement>('input[name="el-corner"]'),
];
const handoffCheckbox = req<HTMLInputElement>("exp-handoff");
const copySourceBtn = req<HTMLButtonElement>("elements-copy-source");
const sourcePre = req<HTMLPreElement>("elements-authored-source");

const rowSnippet = HIGHLIGHTED_SNIPPETS["elements-row"];
if (rowSnippet) {
  renderHighlightedSnippet(sourcePre, rowSnippet);
}

function readThemeState(): NonNullable<SpecimenCommandMessage["theme"]> {
  const html = document.documentElement;
  const mode: "light" | "dark" | "system" =
    html.dataset.theme === "dark"
      ? "dark"
      : html.dataset.theme === "light"
        ? "light"
        : "system";
  const contrast: "normal" | "high" | "forced" = html.classList.contains(
    "fc-simulate",
  )
    ? "forced"
    : html.classList.contains("hc-simulate")
      ? "high"
      : "normal";
  const computed = getComputedStyle(html);
  const customProps: Record<string, string> = {};
  for (const prop of [
    "--axm-key-brand-hue",
    "--axm-key-brand-chroma",
    "--axm-key-accent-hue",
    "--axm-key-accent-chroma",
  ]) {
    const val = computed.getPropertyValue(prop).trim();
    if (val) customProps[prop] = val;
  }
  return {
    mode,
    contrast,
    tokens: customProps,
  };
}

function currentCommand(): SpecimenCommandMessage {
  const lens =
    (lensRadios.find((r) => r.checked)
      ?.value as SpecimenCommandMessage["lens"]) ?? "normal";
  const rowCount =
    Number(countRadios.find((r) => r.checked)?.value) === 20 ? 20 : 3;
  const corner =
    (cornerRadios.find((r) => r.checked)
      ?.value as SpecimenCommandMessage["corner"]) ?? "flow";
  return {
    type: "axm-specimen-cmd",
    lens,
    rowCount,
    corner,
    handoffEnabled: handoffCheckbox.checked,
    theme: readThemeState(),
  };
}

function postToSpecimen(): void {
  const win = iframe.contentWindow;
  if (!win) return;
  win.postMessage(currentCommand(), window.location.origin);
}

function syncWidth(px: number): void {
  const clamped = Math.max(260, Math.min(880, Math.round(px)));
  frameShell.style.setProperty("--specimen-width", `${clamped}px`);
  widthRange.value = String(clamped);
  if (document.activeElement !== widthNumber) {
    widthNumber.value = String(clamped);
  }
}

widthRange.addEventListener("input", () => {
  syncWidth(widthRange.valueAsNumber);
});

widthNumber.addEventListener("input", () => {
  const v = widthNumber.valueAsNumber;
  if (Number.isFinite(v) && v >= 260 && v <= 880) {
    syncWidth(v);
  }
});

for (const input of [
  ...lensRadios,
  ...countRadios,
  ...cornerRadios,
  handoffCheckbox,
]) {
  input.addEventListener("change", () => {
    postToSpecimen();
  });
}

// Keep specimen synchronized whenever the header Theme popover changes mode/contrast/hue
siteTheme.subscribe(() => {
  postToSpecimen();
});

const htmlObserver = new MutationObserver(() => {
  postToSpecimen();
});
htmlObserver.observe(document.documentElement, {
  attributes: true,
  attributeFilter: ["class", "data-theme", "style"],
});

iframe.addEventListener("load", () => {
  postToSpecimen();
});

// Listen for read-only focus/state observations from the specimen
window.addEventListener("message", (event) => {
  if (event.origin !== window.location.origin) return;
  const msg = event.data as SpecimenStateMessage | null;
  if (!msg || msg.type !== "axm-specimen-state") return;

  traceSentence.textContent = msg.sentence;
  traceFocus.textContent = msg.activeLabel;
  traceShowing.textContent = msg.openDialog ?? msg.showingPopover ?? "none";
  traceStates.textContent =
    msg.matchedStates.length > 0 ? msg.matchedStates.join(" · ") : "idle";
  traceEvent.textContent = msg.lastEvent;
  traceRow.textContent = `${msg.activeRowId} (${msg.visibleRowCount} visible)`;
});

// Quick-jump experiment preset buttons
for (const btn of document.querySelectorAll<HTMLButtonElement>(
  "button[data-preset]",
)) {
  btn.addEventListener("click", () => {
    const preset = btn.dataset.preset;
    req("elements-frame-shell")
      .closest(".elements-bench")
      ?.scrollIntoView({ block: "center" });
    if (preset === "light-dismiss") {
      syncWidth(680);
      document.querySelector<HTMLInputElement>(
        'input[name="el-corner"][value="flow"]',
      )!.checked = true;
      document.querySelector<HTMLInputElement>(
        'input[name="el-lens"][value="focus"]',
      )!.checked = true;
      postToSpecimen();
      traceSentence.textContent =
        'Experiment 1 ready: open "api actions", then click "Filter services", or compare side-by-side below.';
    } else if (preset === "popover-modal") {
      syncWidth(680);
      document.querySelector<HTMLInputElement>(
        'input[name="el-corner"][value="flow"]',
      )!.checked = true;
      document.querySelector<HTMLInputElement>(
        'input[name="el-lens"][value="focus"]',
      )!.checked = true;
      handoffCheckbox.checked = false;
      postToSpecimen();
      traceSentence.textContent =
        'Experiment 2 ready: open "api actions" → "Rename service" → press Escape. Then enable the focus-handoff enhancement and repeat.';
    } else if (preset === "twenty-rows") {
      document.querySelector<HTMLInputElement>(
        'input[name="el-rows"][value="20"]',
      )!.checked = true;
      document.querySelector<HTMLInputElement>(
        'input[name="el-corner"][value="flow"]',
      )!.checked = true;
      document.querySelector<HTMLInputElement>(
        'input[name="el-lens"][value="structure"]',
      )!.checked = true;
      postToSpecimen();
      traceSentence.textContent =
        "Experiment 3 ready: scroll to row 17, switch Text/JSON, and open its Actions popover. All 20 rows stay independent.";
    } else if (preset === "narrow-corner") {
      syncWidth(340);
      document.querySelector<HTMLInputElement>(
        'input[name="el-corner"][value="bottom-right"]',
      )!.checked = true;
      document.querySelector<HTMLInputElement>(
        'input[name="el-lens"][value="structure"]',
      )!.checked = true;
      postToSpecimen();
      traceSentence.textContent =
        "Experiment 4 ready: iframe resized to 340px and pinned to the bottom-right viewport edge. Open Actions to watch CSS Anchor Positioning flip.";
    } else if (preset === "forced-colors") {
      document.documentElement.classList.add("fc-simulate");
      document.documentElement.classList.remove("hc-simulate");
      document.querySelector<HTMLInputElement>(
        'input[name="el-lens"][value="normal"]',
      )!.checked = true;
      postToSpecimen();
      traceSentence.textContent =
        "Experiment 5 ready: Forced Colors Preview active. Open Actions and check focused + selected radios, and compare Overlay borders below.";
    }
  });
}

// ── Side-by-side Native Contract vs. Common Regressions proof ──
const proofRadios = [
  ...document.querySelectorAll<HTMLInputElement>('input[name="el-proof"]'),
];
const proofPads = [
  ...document.querySelectorAll<HTMLElement>("[data-proof-pad]"),
];
const proofPanels = [
  ...document.querySelectorAll<HTMLElement>("[data-proof-panel]"),
];

type Tone = "fail" | "pass";

function reading(id: string) {
  const caption = req(`${id}-caption`);
  const pin = req(`${id}-pin`);
  let marked: HTMLElement | undefined;
  function clear() {
    if (marked) delete marked.dataset.focusPin;
    marked = undefined;
    caption.hidden = false;
    pin.hidden = true;
  }
  function show(
    tone: Tone,
    result: string,
    detail: string,
    target?: HTMLElement,
  ) {
    clear();
    marked = target;
    if (target) target.dataset.focusPin = tone;
    caption.hidden = true;
    pin.dataset.tone = tone;
    const label = document.createElement("strong");
    label.textContent = result;
    pin.replaceChildren(label, detail);
    pin.hidden = false;
  }
  return { clear, show };
}

function controls(name: string) {
  return document.querySelector<HTMLElement>(
    `[data-proof-pad="${name}"] .elements-proof-controls`,
  )!;
}

const sides = ["prob", "sol"] as const;
const filters = sides.map((side) => {
  const id = `pf-${side}`;
  const trigger = req(`${id}-trigger`);
  const menu = req(`${id}-menu`);
  const filter = req<HTMLInputElement>(`${id}-filter`);
  const result = reading(id);
  menu.addEventListener("beforetoggle", (event) => {
    if ((event as ToggleEvent).newState === "open") result.clear();
  });
  menu.addEventListener("toggle", () => {
    // Limit the deliberate regression to this trial. Switching slides and
    // resetting also dismiss the menu and must leave the new control focused.
    if (menu.matches(":popover-open") || document.activeElement !== filter)
      return;
    if (side === "prob") {
      trigger.focus({ preventScroll: true });
      result.show(
        "fail",
        "Focus → api actions",
        "The close listener pulled the cursor out of the field.",
        trigger,
      );
    } else {
      result.show(
        "pass",
        "Focus → Filter services",
        "The cursor stayed where you clicked. Try typing.",
        filter,
      );
    }
  });
  return () => {
    filter.value = "";
    result.clear();
  };
});

const modals = sides.map((side) => {
  const id = `pm-${side}`;
  const dialog = req<HTMLDialogElement>(`${id}-dialog`);
  const trigger = req(`${id}-trigger`);
  const menu = req(`${id}-menu`);
  const result = reading(id);
  preserveNativeEscape(dialog);
  dialog.addEventListener("command", (event) => {
    if ((event as CommandEvent).command !== "show-modal") return;
    result.clear();
    if (side === "sol") {
      menu.hidePopover();
      trigger.focus({ preventScroll: true });
    }
  });
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    // Chromium can still report Cancel inside the *closed* dialog until
    // the next rendering update. Sample after focus has left that subtree.
    if (dialog.contains(document.activeElement)) {
      requestAnimationFrame(() => requestAnimationFrame(reportFocus));
    } else reportFocus();
  });
  function reportFocus() {
    if (dialog.open) return;
    const active = document.activeElement;
    if (active === trigger) {
      result.show(
        "pass",
        "Focus → api actions",
        "Keyboard navigation resumes on the same row.",
        trigger,
      );
    } else {
      // WebKit pointer clicks can restore the reader’s scroll container; in
      // Chromium, a closed dialog's button can linger until focus fixup resets
      // activeElement to <body>.
      const destination =
        !active || dialog.contains(active)
          ? "<body>"
          : active.id
            ? `#${active.id}`
            : `<${active.localName}>`;
      result.show(
        "fail",
        `Focus → ${destination}`,
        "The menu has closed. Focus left the service row.",
      );
    }
  }
  return result.clear;
});

for (const [name, action, resets] of [
  ["focus", "light-dismiss-reset", filters],
  ["modal", "modal-reset", modals],
] as const) {
  controls(name).append(
    createProofActionButton({
      label: "Reset",
      action,
      onClick: () => resets.forEach((reset) => reset()),
    }),
  );
}

// These screens model a host gesture. They never synthesize native key events.
const screens = sides.map((side) => {
  const id = `pd-${side}`;
  return { side, dialog: req(`${id}-dialog`), result: reading(id) };
});
function sendGesture(channel?: string) {
  for (const { side, dialog, result } of screens) {
    const keyboard = channel === "Esc";
    dialog.hidden = !!channel && (keyboard || side === "sol");
    if (!channel) result.clear();
    else if (!dialog.hidden) {
      result.show(
        "fail",
        `${channel} → still open`,
        "The gesture sent a close request, not a keystroke.",
        dialog,
      );
    } else {
      result.show(
        "pass",
        `${channel} → closed`,
        side === "prob"
          ? "Escape matched the key listener. Try Android Back."
          : "The browser handled the close request.",
      );
    }
  }
}
controls("dismiss").append(
  createKeycapButton({
    keycap: "Esc",
    label: "",
    action: "dismiss-esc",
    onClick: () => sendGesture("Esc"),
  }),
  ...createPlatformDismissButtons(sendGesture),
  createProofActionButton({
    label: "Reopen",
    action: "dismiss-reopen",
    onClick: () => sendGesture(),
  }),
);

const systemForced = matchMedia("(forced-colors: active)");
let localForced = false;
const overlays = sides.map((side) => {
  const id = `pr-${side}`;
  const viewport = req(`${id}-viewport`);
  const overlay = req(`${id}-overlay`);
  const toggle = req(`${id}-toggle`);
  const result = reading(id);
  function setOpen(open: boolean) {
    overlay.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    if (!open || !viewport.classList.contains("fc-simulate")) result.clear();
    else if (side === "prob")
      result.show(
        "fail",
        "Shadow removed → edge lost",
        "Menu commands blend into the workers row.",
      );
    else
      result.show(
        "pass",
        "1px border → edge visible",
        "The border still separates the menu from the list.",
      );
  }
  toggle.addEventListener("click", () => setOpen(!!overlay.hidden));
  return (forced: boolean) => {
    viewport.classList.toggle("fc-simulate", forced);
    setOpen(true);
  };
});
const forcedToggle = createProofActionButton({
  label: "Forced Colors",
  action: "toggle-forced-colors",
  pressed: false,
  onClick: () => {
    localForced = !localForced;
    syncRegime();
  },
});
controls("regime").append(forcedToggle);
function syncRegime() {
  const inherited =
    systemForced.matches ||
    document.documentElement.classList.contains("fc-simulate");
  const forced = inherited || localForced;
  const cue = controls("regime").previousElementSibling!;
  cue.textContent = inherited
    ? "Forced Colors is active. Compare the edges beside the workers row."
    : "Toggle Forced Colors. Follow each menu edge past the workers row.";
  forcedToggle.disabled = inherited;
  forcedToggle.textContent = inherited
    ? "Forced Colors active"
    : "Forced Colors";
  forcedToggle.setAttribute("aria-pressed", String(forced));
  for (const update of overlays) update(forced);
}
new MutationObserver(syncRegime).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ["class"],
});
systemForced.addEventListener("change", syncRegime);
syncRegime();

function setDeckSlideActive(slide: HTMLElement, active: boolean): void {
  slide.dataset.axmActive = active ? "true" : "false";
  slide.inert = !active;
  if (active) {
    slide.removeAttribute("aria-hidden");
  } else {
    slide.setAttribute("aria-hidden", "true");
    // Dismiss any open top-layer surfaces inside an outgoing Deck slide.
    for (const openPopover of slide.querySelectorAll<HTMLElement>(
      "[popover]:popover-open",
    )) {
      openPopover.hidePopover();
    }
    for (const openDialog of slide.querySelectorAll<HTMLDialogElement>(
      "dialog[open]",
    )) {
      openDialog.close();
    }
  }
}

function syncProofPanel(): void {
  const active = proofRadios.find((r) => r.checked)?.value ?? "focus";
  for (const pad of proofPads) {
    setDeckSlideActive(pad, pad.dataset.proofPad === active);
  }
  for (const panel of proofPanels) {
    setDeckSlideActive(panel, panel.dataset.proofPanel === active);
  }
}

for (const radio of proofRadios) {
  radio.addEventListener("change", syncProofPanel);
}

syncProofPanel();

let copyResetTimer: ReturnType<typeof setTimeout> | undefined;

function flashCopyLabel(label: string): void {
  clearTimeout(copyResetTimer);
  copySourceBtn.textContent = label;
  copyResetTimer = setTimeout(() => {
    copySourceBtn.textContent = "Copy";
  }, 1500);
}

function selectSourceFallback(): boolean {
  const code = sourcePre.querySelector("code");
  if (!code) return false;
  const selection = window.getSelection();
  if (!selection) return false;
  const range = document.createRange();
  range.selectNodeContents(code);
  selection.removeAllRanges();
  selection.addRange(range);
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  }
}

copySourceBtn.addEventListener("click", () => {
  const text = sourcePre.querySelector("code")?.textContent ?? "";
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).then(
      () => flashCopyLabel("Copied"),
      () => flashCopyLabel(selectSourceFallback() ? "Copied" : "Copy failed"),
    );
    return;
  }
  flashCopyLabel(selectSourceFallback() ? "Copied" : "Copy failed");
});

const stagePane = frameShell.parentElement as HTMLElement | null;
const initialWidth =
  stagePane && stagePane.clientWidth >= 260
    ? Math.min(680, Math.floor(stagePane.clientWidth / 10) * 10)
    : 680;
syncWidth(initialWidth);
