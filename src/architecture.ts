import { defineAxiomaticLayout } from "@design-axioms/layout";
import { installMore } from "@design-axioms/layout/more";
import { initSiteTheme } from "./theme.ts";
import { enhanceTokenPills } from "./tokens.ts";

defineAxiomaticLayout();
const siteTheme = initSiteTheme();
enhanceTokenPills();

function req<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing #${id}`);
  return el as T;
}

const widthRange = req<HTMLInputElement>("arch-seam-width");
const widthNum = req<HTMLInputElement>("arch-seam-width-num");
const panelFrame = req<HTMLDivElement>("panel-seam-frame");
const row = req<HTMLElement>("arch-more-row");
const trigger = req<HTMLButtonElement>("arch-more-trigger");
const panel = req<HTMLElement>("arch-side-panel");
const panelCaption = req<HTMLParagraphElement>("panel-seam-caption");

const members = [...row.querySelectorAll<HTMLElement>("[data-more-member]")];
const buttons = members.map((m) =>
  m.tagName === "BUTTON"
    ? (m as HTMLButtonElement)
    : m.querySelector<HTMLButtonElement>("button")!,
);
let current = buttons[0]?.dataset.section ?? "Overview";

function syncPressedStates() {
  for (const btn of buttons) {
    btn.setAttribute("aria-pressed", String(btn.dataset.section === current));
  }
}

const more = installMore(
  { row, trigger, members, panel },
  buttons.map((btn) => btn.dataset.section === current),
);

for (const btn of buttons) {
  btn.addEventListener("click", () => {
    current = btn.dataset.section ?? current;
    syncPressedStates();
    more.mark(buttons.map((b) => b.dataset.section === current));
    if (panel.matches(":popover-open")) {
      panel.hidePopover?.();
    }
    updateCaption();
  });
}

function updateCaption() {
  const inlineCount = members.filter((m) => m.parentNode === row).length;
  const overflowCount = members.length - inlineCount;
  panelCaption.textContent = `${inlineCount}/${members.length} inline \u00b7 ${overflowCount} in native popover`;
}

const obs = new MutationObserver(updateCaption);
obs.observe(row, { childList: true });
more.whenDecided(updateCaption);

function applySeamWidth(rawPx: number, syncNum = true) {
  const px = Math.max(180, Math.min(480, Math.round(rawPx)));
  widthRange.value = String(px);
  if (syncNum && document.activeElement !== widthNum) {
    widthNum.value = String(px);
  }
  panelFrame.style.inlineSize = `${px}px`;
}

widthRange.addEventListener("input", () =>
  applySeamWidth(Number(widthRange.value), true),
);
widthNum.addEventListener("input", () => {
  if (Number.isFinite(widthNum.valueAsNumber)) {
    applySeamWidth(widthNum.valueAsNumber, false);
  }
});
widthNum.addEventListener("blur", () => {
  widthNum.value = widthRange.value;
});
widthNum.addEventListener("keydown", (e) => {
  if (e.key === "Enter") widthNum.blur();
});

window.addEventListener("pagehide", (event) => {
  if (event.persisted) return;
  obs.disconnect();
  more.dispose();
  siteTheme.dispose();
});
