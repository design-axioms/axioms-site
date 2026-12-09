import { defineAxiomaticLayout } from "@design-axioms/layout";
import { disclosingAttribute, installMore } from "@design-axioms/layout/more";
import { createReturnPolicy } from "@design-axioms/interaction/shims";
import {
  bindPopoverFallbackReturn,
  initSiteTheme,
  isFocusRedirectedOutside,
} from "./theme.ts";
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
const panelMount = req<HTMLDivElement>("panel-seam-mount");
const panelCaption = req<HTMLParagraphElement>("panel-seam-caption");
const parkingFrame = req<HTMLDivElement>("parking-seam-frame");
const parkingMount = req<HTMLDivElement>("parking-seam-mount");
const parkingCaption = req<HTMLParagraphElement>("parking-seam-caption");

const SECTIONS = ["Overview", "Color", "Layout", "Interaction"] as const;
const disposables: Array<() => void> = [];

function mountOverflowCard(
  mode: "panel" | "parking",
  mountEl: HTMLElement,
  captionEl: HTMLElement,
) {
  let current: string = SECTIONS[0];

  const row = document.createElement("div");
  row.className = "overflow-row border-decorative";
  row.tabIndex = -1;

  const members: HTMLDivElement[] = [];
  const buttons = new Map<string, HTMLButtonElement>();
  const pickerButtons = new Map<string, HTMLButtonElement>();
  const syncPressedStates = () => {
    for (const [k, b] of buttons.entries()) {
      b.setAttribute("aria-pressed", String(k === current));
    }
    for (const [k, b] of pickerButtons.entries()) {
      b.setAttribute("aria-pressed", String(k === current));
    }
  };

  for (const label of SECTIONS) {
    const member = document.createElement("div");
    member.className = "overflow-member";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "mini-btn surface-workspace text-high border-interactive";
    btn.setAttribute("aria-pressed", String(label === current));
    btn.textContent = label;
    btn.addEventListener("click", () => {
      current = label;
      syncPressedStates();
      more.mark(SECTIONS.map((s) => s === current));
      if (mode === "panel" && overflowEl.matches(":popover-open")) {
        overflowEl.hidePopover?.();
      }
      updateCaption();
    });
    buttons.set(label, btn);
    member.append(btn);
    members.push(member);
    row.append(member);
  }

  const overflowEl = document.createElement("div");
  if (mode === "panel") {
    overflowEl.id = "arch-side-panel";
    overflowEl.className =
      "more-panel surface-card text-high border-interactive";
    overflowEl.setAttribute("popover", "auto");
    overflowEl.setAttribute("role", "group");
    overflowEl.setAttribute("aria-label", "Overflow sections");
  } else {
    overflowEl.id = "arch-side-parking";
    overflowEl.className = "source-parking";
  }

  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "mini-btn surface-action text-high border-interactive";
  trigger.textContent = "More";
  trigger.setAttribute(
    "popovertarget",
    mode === "panel" ? "arch-side-panel" : "arch-side-picker",
  );

  row.append(trigger, overflowEl);
  mountEl.append(row);

  let picker: HTMLDivElement | null = null;
  if (mode === "parking") {
    picker = document.createElement("div");
    picker.id = "arch-side-picker";
    picker.className =
      "picker-popover surface-card text-high border-interactive";
    picker.setAttribute("popover", "auto");
    picker.setAttribute("role", "group");
    picker.setAttribute("aria-label", "All sections picker");

    const list = document.createElement("ul");
    list.className = "picker-list";
    for (const [index, label] of SECTIONS.entries()) {
      const li = document.createElement("li");
      li.className = "picker-item";
      const choice = document.createElement("button");
      choice.type = "button";
      choice.className =
        "mini-btn surface-workspace text-high border-interactive";
      choice.style.flex = "1 1 auto";
      choice.setAttribute("aria-pressed", String(label === current));
      if (index === 0) choice.autofocus = true;
      choice.textContent = label;
      choice.addEventListener("click", () => {
        current = label;
        syncPressedStates();
        more.mark(SECTIONS.map((s) => s === current));
        picker?.hidePopover?.();
        updateCaption();
      });
      pickerButtons.set(label, choice);
      li.append(choice);
      list.append(li);
    }
    picker.append(list);
    mountEl.append(picker);
  }

  const more = installMore(
    mode === "panel"
      ? { row, trigger, members, panel: overflowEl }
      : { row, trigger, members, parking: overflowEl },
    SECTIONS.map((s) => s === current),
  );

  const isTriggerVisible = () =>
    row.hasAttribute(disclosingAttribute) &&
    (trigger.checkVisibility?.({ checkVisibilityCSS: true }) ?? false);

  const returnFocus = createReturnPolicy(
    [
      {
        kind: "invokerIfConnected",
        element: trigger,
        isVisible: isTriggerVisible,
      },
      {
        kind: "resolve",
        resolve: () => {
          const cur = buttons.get(current);
          return cur && cur.parentElement?.parentNode === row ? cur : null;
        },
      },
      { kind: "container", element: row },
    ],
    {
      yieldIfRedirected: () =>
        picker ? isFocusRedirectedOutside(picker) : false,
    },
  );

  if (picker) {
    disposables.push(bindPopoverFallbackReturn(picker, returnFocus));
  }

  function updateCaption() {
    const inlineCount = members.filter((m) => m.parentNode === row).length;
    const hiddenCount = members.length - inlineCount;
    captionEl.textContent =
      mode === "panel"
        ? `${inlineCount}/${SECTIONS.length} inline \u00b7 ${hiddenCount} inside popover menu`
        : `${inlineCount}/${SECTIONS.length} inline \u00b7 ${hiddenCount} parked in hidden container`;
  }

  const obs = new MutationObserver(updateCaption);
  obs.observe(row, { childList: true });
  more.whenDecided(updateCaption);

  disposables.push(() => {
    obs.disconnect();
    more.dispose();
  });
}

mountOverflowCard("panel", panelMount, panelCaption);
mountOverflowCard("parking", parkingMount, parkingCaption);

function applySeamWidth(rawPx: number, syncNum = true) {
  const px = Math.max(180, Math.min(480, Math.round(rawPx)));
  widthRange.value = String(px);
  if (syncNum && document.activeElement !== widthNum) {
    widthNum.value = String(px);
  }
  panelFrame.style.inlineSize = `${px}px`;
  parkingFrame.style.inlineSize = `${px}px`;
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
  for (const fn of disposables) fn();
  siteTheme.dispose();
});
