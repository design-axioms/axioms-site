/**
 * Read-only observer + controlled experiment harness inside `/elements/specimen/index.html`.
 *
 * Notice what is NOT here:
 * - Zero manual popover positioning or visualViewport math
 * - No scripted dismissal (the browser owns close requests)
 * - Zero custom radio/choice keyboard or click listeners
 * - Zero dialog showModal() / close() click glue (native command/commandfor owns it)
 *
 * The only interactive behaviors wired here are:
 * 1. Optional Experiment 2 ("Popover -> Modal focus handoff") toggled off by default
 *    when the lab is in "Browser only" mode so Yehuda can observe both paths live.
 * 2. Optional "Break this guarantee" single-regression toggles (unconditional
 *    body-focus hijack on popover close; stripped overlay borders; fieldset flex).
 * 3. Live filter input, Download JSON status notice, and rename form commit.
 * 4. Read-only focus / event / state telemetry posted to the parent lab window.
 */
import { defineAxiomaticLayout } from "@design-axioms/layout";

import { preserveNativeEscape } from "./proof-controls.ts";

defineAxiomaticLayout();
for (const dialog of document.querySelectorAll("dialog"))
  preserveNativeEscape(dialog);

export interface SpecimenStateMessage {
  readonly type: "axm-specimen-state";
  readonly sentence: string;
  readonly activeLabel: string;
  readonly activeTag: string;
  readonly showingPopover: string | null;
  readonly openDialog: string | null;
  readonly lastEvent: string;
  readonly matchedStates: readonly string[];
  readonly activeRowId: string;
  readonly visibleRowCount: number;
}

export interface SpecimenCommandMessage {
  readonly type: "axm-specimen-cmd";
  readonly rowCount?: 3 | 20;
  readonly corner?:
    "flow" | "top-left" | "top-right" | "bottom-left" | "bottom-right";
  readonly lens?: "normal" | "structure" | "focus" | "agent";
  readonly handoffEnabled?: boolean;
  readonly breakFocusHijack?: boolean;
  readonly breakStripBorder?: boolean;
  readonly breakFieldsetSwitcher?: boolean;
  readonly theme?: {
    readonly mode: "light" | "dark" | "system";
    readonly contrast: "normal" | "high" | "forced";
    readonly tokens?: Readonly<Record<string, string>>;
  };
}

let currentLens: "normal" | "structure" | "focus" | "agent" = "normal";
let handoffEnabled = false;
let breakFocusHijack = false;
let configuredRowCount: 3 | 20 = 3;
let visibleRowCount = 3;
let activeRowId = "r1";
let lastEvent = "Ready: open an Actions popover or switch Text/JSON.";
let lastSentence =
  "Native HTML is running: try opening api actions, then clicking Filter services.";

const statusEl = document.getElementById("specimen-status");
const countReadout = document.getElementById("row-count-readout");
const filterInput = document.getElementById(
  "filter-services",
) as HTMLInputElement | null;
const lensOverlay = document.getElementById("specimen-lens-overlay");

function describeElement(el: Element | null): string {
  if (!el || el === document.body || el === document.documentElement) {
    return "<body> (document)";
  }
  const tag = el.tagName.toLowerCase();
  if (el instanceof HTMLInputElement) {
    if (el.type === "radio") {
      return `radio "${el.value}" (${el.name})`;
    }
    if (el.placeholder) return `input "${el.placeholder}"`;
    return `input#${el.id || el.name}`;
  }
  if (el instanceof HTMLButtonElement || el instanceof HTMLAnchorElement) {
    const label = el.textContent?.trim().replace(/\s+/g, " ") ?? "";
    return `${tag} "${label}"`;
  }
  return el.id ? `${tag}#${el.id}` : tag;
}

function findRowId(el: Element | null): string | null {
  const row = el?.closest<HTMLElement>("[data-row-id]");
  return row?.dataset.rowId ?? null;
}

function closeRowTopLayer(row: HTMLElement): void {
  for (const popover of row.querySelectorAll<HTMLElement>(
    "[popover]:popover-open",
  )) {
    try {
      popover.hidePopover();
    } catch {
      // Ignore if already dismissed
    }
  }
  for (const dialog of row.querySelectorAll<HTMLDialogElement>(
    "dialog[open]",
  )) {
    dialog.close();
  }
}

function syncRowVisibility(): void {
  const inCornerMode =
    Boolean(document.body.dataset.corner) &&
    document.body.dataset.corner !== "flow";
  const query = inCornerMode
    ? ""
    : (filterInput?.value.trim().toLowerCase() ?? "");
  let shown = 0;
  let hidFocusedRow = false;
  let activeRowVisible = false;
  let firstVisibleRowId: string | null = null;
  for (const row of document.querySelectorAll<HTMLElement>("[data-row-id]")) {
    const isExtra = row.hasAttribute("data-extra-row");
    const allowedByCorner = !inCornerMode || row.id === "r1";
    const allowedByCount = configuredRowCount === 20 || !isExtra;
    const svc = (row.dataset.service ?? "").toLowerCase();
    const matchesQuery = query === "" || svc.includes(query);
    const visible = allowedByCorner && allowedByCount && matchesQuery;
    if (!visible) {
      closeRowTopLayer(row);
      if (
        document.activeElement instanceof HTMLElement &&
        row.contains(document.activeElement)
      ) {
        hidFocusedRow = true;
      }
    }
    row.hidden = !visible;
    if (visible) {
      shown++;
      if (!firstVisibleRowId && row.dataset.rowId) {
        firstVisibleRowId = row.dataset.rowId;
      }
      if (row.dataset.rowId === activeRowId) {
        activeRowVisible = true;
      }
    }
  }
  visibleRowCount = shown;
  if (!activeRowVisible && firstVisibleRowId) {
    activeRowId = firstVisibleRowId;
  }
  if (hidFocusedRow) {
    if (filterInput && !inCornerMode) {
      filterInput.focus();
    } else if (firstVisibleRowId) {
      document.getElementById(`${firstVisibleRowId}-actions-trigger`)?.focus();
    }
  }
  if (countReadout) {
    countReadout.textContent = `${shown} ${shown === 1 ? "service" : "services"} visible`;
  }
}

function collectMatchedStates(): string[] {
  const states: string[] = [];
  if (document.querySelector('[popover="auto"]:popover-open')) {
    states.push(":popover-open");
  }
  if (document.querySelector("dialog[open]")) {
    states.push("dialog[open] / :modal");
  }
  if (document.querySelector(":focus-visible")) {
    states.push(":focus-visible");
  }
  if (document.querySelector("axm-choice input:checked")) {
    states.push(":checked");
  }
  if (document.querySelector(":target")) {
    states.push(":target");
  }
  return states;
}

function emitState(sentenceOverride?: string): void {
  if (sentenceOverride) lastSentence = sentenceOverride;
  const active = document.activeElement;
  const rowId = findRowId(active);
  if (rowId) activeRowId = rowId;

  const openPopover = document.querySelector<HTMLElement>(
    '[popover="auto"]:popover-open',
  );
  const openDialog = document.querySelector<HTMLDialogElement>("dialog[open]");

  const payload: SpecimenStateMessage = {
    type: "axm-specimen-state",
    sentence: lastSentence,
    activeLabel: describeElement(active),
    activeTag: active?.tagName.toLowerCase() ?? "body",
    showingPopover: openPopover?.id ? `#${openPopover.id}` : null,
    openDialog: openDialog?.id ? `#${openDialog.id}` : null,
    lastEvent,
    matchedStates: collectMatchedStates(),
    activeRowId,
    visibleRowCount,
  };
  if (window.parent && window.parent !== window) {
    window.parent.postMessage(payload, window.location.origin);
  }
  renderLens();
}

let lensPromoteQueued = false;

function scheduleLensPromotion(): void {
  if (!lensOverlay || lensPromoteQueued) return;
  lensPromoteQueued = true;
  requestAnimationFrame(() => {
    lensPromoteQueued = false;
    if (!lensOverlay) return;
    if (currentLens === "normal") {
      if (lensOverlay.matches(":popover-open")) {
        lensOverlay.hidePopover();
      }
      return;
    }
    try {
      if (lensOverlay.matches(":popover-open")) {
        lensOverlay.hidePopover();
      }
      lensOverlay.showPopover();
    } catch {
      // Ignore transient InvalidStateError if another popover transition is mid-flight.
    }
  });
}

function selectViewportRows(limit: number): HTMLElement[] {
  const allVisible = Array.from(
    document.querySelectorAll<HTMLElement>("[data-row-id]:not([hidden])"),
  );
  const inViewport = allVisible.filter((row) => {
    const r = row.getBoundingClientRect();
    return r.bottom > 0 && r.top < window.innerHeight && r.height > 0;
  });
  const selected = inViewport.slice(0, limit);
  const openPanel = document.querySelector<HTMLElement>(
    '[popover="auto"]:popover-open',
  );
  const openRow = openPanel?.closest<HTMLElement>("[data-row-id]");
  if (openRow && !openRow.hidden && !selected.includes(openRow)) {
    selected.push(openRow);
  }
  return selected;
}

function renderLens(): void {
  if (!lensOverlay) return;
  lensOverlay.innerHTML = "";
  if (currentLens === "normal") {
    scheduleLensPromotion();
    return;
  }

  // Re-promote the manual popover to the top of the top-layer stack on the next
  // frame so lens annotations paint above any open modal <dialog> or auto popover
  // without re-entering a running popover show/hide algorithm.
  scheduleLensPromotion();

  const addBox = (el: Element, label: string, color: string) => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    const box = document.createElement("div");
    box.className = "lens-box";
    box.style.setProperty("--lens-color", color);
    box.style.left = `${r.left}px`;
    box.style.top = `${r.top}px`;
    box.style.width = `${r.width}px`;
    box.style.height = `${r.height}px`;
    const tag = document.createElement("span");
    tag.className = "lens-tag";
    tag.textContent = label;
    if (r.left > window.innerWidth * 0.55) {
      tag.style.insetInlineStart = "auto";
      tag.style.insetInlineEnd = "0";
    }
    box.appendChild(tag);
    lensOverlay.appendChild(box);
  };

  if (currentLens === "structure") {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "lens-svg");
    lensOverlay.appendChild(svg);

    const visibleRows = selectViewportRows(4);

    for (const row of visibleRows) {
      const choice = row.querySelector("axm-choice");
      const popoverHost = row.querySelector("axm-popover");
      if (choice) addBox(choice, "<axm-choice>", "#0f766e");
      if (popoverHost) addBox(popoverHost, "<axm-popover>", "#2563eb");

      const openPanel = popoverHost?.querySelector("[popover]:popover-open");
      const trigger = popoverHost?.querySelector("[popovertarget]");
      if (openPanel && trigger) {
        addBox(openPanel, `#${openPanel.id} (:popover-open)`, "#7c3aed");
        const tr = trigger.getBoundingClientRect();
        const pr = openPanel.getBoundingClientRect();
        const line = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "line",
        );
        line.setAttribute("x1", String(tr.left + tr.width / 2));
        line.setAttribute("y1", String(tr.bottom));
        line.setAttribute("x2", String(pr.left + pr.width / 2));
        line.setAttribute("y2", String(pr.top));
        line.setAttribute("stroke", "#7c3aed");
        line.setAttribute("stroke-width", "2");
        line.setAttribute("stroke-dasharray", "4 3");
        svg.appendChild(line);
      }
    }
    const openDialog = document.querySelector("dialog[open]");
    if (openDialog) {
      addBox(openDialog, `dialog#${openDialog.id} (:modal)`, "#b45309");
    }
  } else if (currentLens === "focus") {
    const active = document.activeElement;
    if (
      active &&
      active !== document.body &&
      active !== document.documentElement
    ) {
      addBox(active, `FOCUS · ${describeElement(active)}`, "#dc2626");
    }
    for (const checked of document.querySelectorAll(
      "[data-row-id]:not([hidden]) axm-choice label:has(> input:checked)",
    )) {
      addBox(checked, "SELECTED (:checked)", "#0f766e");
    }
  } else if (currentLens === "agent") {
    const visibleRows = selectViewportRows(3);
    for (const row of visibleRows) {
      const fs = row.querySelector("fieldset");
      const btn = row.querySelector("[popovertarget]");
      if (fs) addBox(fs, "role=group (native fieldset)", "#1d4ed8");
      if (btn) addBox(btn, `button "${btn.textContent?.trim()}"`, "#047857");
    }
    const openPanel = document.querySelector('[popover="auto"]:popover-open');
    if (openPanel) {
      addBox(openPanel, "top-layer group (native popover)", "#7c3aed");
    }
  }
}

// ── Experiment 2: Candidate Popover -> Modal focus handoff ──
// Fires on the dialog's native `command` event BEFORE showModal() runs.
// When enabled, if the invoker lives inside an open [popover="auto"], move
// focus to that popover's visible trigger so native dialog close restores
// focus back to the row's Actions button instead of dropping to <body>.
document.addEventListener(
  "command",
  (rawEvent) => {
    const event = rawEvent as Event & {
      command?: string;
      source?: HTMLElement | null;
    };
    const dialog = event.target;
    if (
      !(dialog instanceof HTMLDialogElement) ||
      event.command !== "show-modal"
    ) {
      return;
    }
    const invoker =
      event.source ?? (document.activeElement as HTMLElement | null);
    const parentPopover = invoker?.closest<HTMLElement>("[popover]");
    const host = parentPopover?.closest("axm-popover");
    const trigger = host?.querySelector<HTMLElement>(
      "[popovertarget], [commandfor]",
    );

    if (handoffEnabled && parentPopover && trigger) {
      if (parentPopover.matches(":popover-open")) {
        parentPopover.hidePopover();
      }
      trigger.focus({ preventScroll: true });
      lastEvent = `command="show-modal" -> handed focus target to #${trigger.id}`;
      emitState(
        `Handoff active: moved dialog return-focus target to "${trigger.textContent?.trim()}" before showModal(). Press Escape or Cancel to verify.`,
      );
    } else {
      lastEvent = `command="show-modal" on #${dialog.id} (browser-only path)`;
      emitState(
        `Opened #${dialog.id} from inside popover (Browser only). Press Escape or Cancel to see where focus lands on this browser.`,
      );
    }
  },
  true,
);

// Keep open popovers from hanging half-clipped off the viewport edge when their
// anchor scrolls completely out of the root viewport. CSS Anchor Positioning's
// `position-visibility: anchors-visible` only tracks *intervening* scroll
// containers, not root document scroll (observed in both Chromium and WebKit).
function hidePopoverIfAnchorOffscreen(): void {
  const panel = document.querySelector<HTMLElement>(
    '[popover="auto"]:popover-open',
  );
  if (!panel) return;
  const trigger = panel
    .closest("axm-popover")
    ?.querySelector<HTMLElement>("[popovertarget], [commandfor]");
  if (!trigger) return;
  const r = trigger.getBoundingClientRect();
  const offscreen =
    r.bottom <= 0 ||
    r.top >= window.innerHeight ||
    r.right <= 0 ||
    r.left >= window.innerWidth;
  if (offscreen) {
    panel.hidePopover();
  }
}

// ── Experiment 1 (Break this guarantee): old 2018 unconditional focus hijack ──
document.addEventListener(
  "toggle",
  (rawEvent) => {
    const event = rawEvent as ToggleEvent & { source?: HTMLElement | null };
    const panel = event.target;
    if (
      !(panel instanceof HTMLElement) ||
      panel === lensOverlay ||
      !panel.hasAttribute("popover")
    ) {
      return;
    }
    if (event.newState === "open") {
      const rowId = findRowId(panel);
      if (rowId) activeRowId = rowId;
      lastEvent = `toggle(open) on #${panel.id}`;
      emitState(
        `Opened #${panel.id} anchored implicitly to its button. Try clicking Filter services or pressing Escape.`,
      );
    } else {
      lastEvent = `toggle(closed) on #${panel.id}`;
      if (breakFocusHijack) {
        const trigger = panel
          .closest("axm-popover")
          ?.querySelector<HTMLElement>("[popovertarget]");
        // Reproduces the classic locald/2018 bug: unconditionally refocusing
        // the trigger on close steals focus away from whatever the user clicked!
        if (trigger) {
          queueMicrotask(() => {
            trigger.focus({ preventScroll: true });
            emitState(
              `REGRESSION ACTIVE: unconditional close listener yanked focus back to "${trigger.textContent?.trim()}" (stole focus from your click target).`,
            );
          });
          return;
        }
      }
      queueMicrotask(() => {
        emitState(
          `Closed #${panel.id}. Focus is now on ${describeElement(document.activeElement)}.`,
        );
      });
    }
  },
  true,
);

// Observe native dialog close & cancel events
document.addEventListener(
  "close",
  (event) => {
    const dialog = event.target;
    if (!(dialog instanceof HTMLDialogElement)) return;
    lastEvent = `close on #${dialog.id}`;
    requestAnimationFrame(() => {
      const active = document.activeElement;
      const dropped =
        !active ||
        active === document.body ||
        active === document.documentElement ||
        dialog.contains(active);
      emitState(
        dropped
          ? `Closed #${dialog.id}. Focus dropped to <body> because its invoker inside the popover is now hidden.`
          : `Closed #${dialog.id}. Focus returned to ${describeElement(active)}.`,
      );
    });
  },
  true,
);

document.addEventListener(
  "cancel",
  (event) => {
    const dialog = event.target;
    if (!(dialog instanceof HTMLDialogElement)) return;
    lastEvent = `cancel (CloseRequest) on #${dialog.id}`;
  },
  true,
);

// Native radio change & rename form submit
document.addEventListener("change", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement) || target.type !== "radio") return;
  const rowId = findRowId(target);
  if (rowId) activeRowId = rowId;
  lastEvent = `change: ${target.name} = "${target.value}"`;
  emitState(
    `Row ${rowId ?? ""}: switched log format to ${target.value.toUpperCase()} via native radio + CSS :has() (0 lines of switcher JS).`,
  );
});

document.addEventListener("submit", (event) => {
  const form = event.target;
  if (
    !(form instanceof HTMLFormElement) ||
    !form.hasAttribute("data-rename-form")
  ) {
    return;
  }
  const input = form.querySelector<HTMLInputElement>('input[name="name"]');
  const row = form.closest<HTMLElement>("[data-row-id]");
  const nextName = input?.value.trim();
  if (row && nextName) {
    const rowId = row.dataset.rowId ?? row.id;
    const h3 = row.querySelector("h3");
    if (h3) h3.textContent = nextName;
    row.dataset.service = nextName;
    const legend = row.querySelector("axm-choice fieldset > legend");
    if (legend) legend.textContent = `Log format for ${nextName}`;
    const trigger = document.getElementById(`${rowId}-actions-trigger`);
    if (trigger) trigger.textContent = `${nextName} actions`;
    const dialogTitle = document.getElementById(`${rowId}-rename-title`);
    if (dialogTitle) dialogTitle.textContent = `Rename ${nextName}`;
    if (input) {
      input.value = nextName;
      input.defaultValue = nextName;
    }
    const downloadBtn = row.querySelector<HTMLButtonElement>(
      'button[data-action="download"]',
    );
    if (downloadBtn) downloadBtn.dataset.service = nextName;
    if (statusEl) {
      statusEl.textContent = `Renamed service to "${nextName}".`;
    }
    lastEvent = `submit(dialog): renamed to "${nextName}"`;
  }
});

document.addEventListener("click", (event) => {
  const target = event.target as Element | null;
  const inPageLink = target?.closest<HTMLAnchorElement>(
    '[popover="auto"] a[href^="#"]',
  );
  if (inPageLink) {
    const panel = inPageLink.closest<HTMLElement>("[popover]");
    if (panel?.matches(":popover-open")) {
      panel.hidePopover();
    }
    return;
  }

  const btn = target?.closest<HTMLButtonElement>(
    'button[data-action="download"]',
  );
  if (!btn) return;
  const svc = btn.dataset.service ?? "service";
  if (statusEl) {
    statusEl.textContent = `Prepared ${svc}.json export (simulated in lab).`;
  }
  btn.closest<HTMLElement>("[popover]")?.hidePopover();
  lastEvent = `download JSON for ${svc}`;
  emitState(
    `Triggered Download JSON for ${svc} and announced via role="status".`,
  );
});

filterInput?.addEventListener("input", () => {
  syncRowVisibility();
  lastEvent = `filter: "${filterInput.value}"`;
  emitState(
    `Filtered services to "${filterInput.value || "(all)"}". Focus stayed on Filter services.`,
  );
});

document.addEventListener("focusin", () => {
  emitState();
});

window.addEventListener(
  "scroll",
  () => {
    hidePopoverIfAnchorOffscreen();
    renderLens();
  },
  { passive: true },
);
window.addEventListener("resize", renderLens, { passive: true });

// Receive lab commands from parent `/elements/` page
window.addEventListener("message", (event) => {
  if (event.origin !== window.location.origin) return;
  const msg = event.data as SpecimenCommandMessage | null;
  if (!msg || msg.type !== "axm-specimen-cmd") return;

  if (msg.rowCount) {
    configuredRowCount = msg.rowCount;
    syncRowVisibility();
  }
  if (msg.corner) {
    document.body.dataset.corner = msg.corner;
    if (msg.corner !== "flow" && filterInput && filterInput.value !== "") {
      filterInput.value = "";
    }
    syncRowVisibility();
  }
  if (msg.lens) {
    currentLens = msg.lens;
  }
  if (typeof msg.handoffEnabled === "boolean") {
    handoffEnabled = msg.handoffEnabled;
  }
  if (typeof msg.breakFocusHijack === "boolean") {
    breakFocusHijack = msg.breakFocusHijack;
  }
  if (typeof msg.breakStripBorder === "boolean") {
    document.documentElement.dataset.expStripBorder = String(
      msg.breakStripBorder,
    );
  }
  if (typeof msg.breakFieldsetSwitcher === "boolean") {
    document.body.dataset.expFieldsetSwitcher = String(
      msg.breakFieldsetSwitcher,
    );
  }
  if (msg.theme) {
    const html = document.documentElement;
    if (msg.theme.mode === "dark") {
      html.dataset.theme = "dark";
      html.style.colorScheme = "dark";
    } else if (msg.theme.mode === "light") {
      html.dataset.theme = "light";
      html.style.colorScheme = "light";
    } else {
      delete html.dataset.theme;
      html.style.colorScheme = "light dark";
    }
    html.classList.toggle("hc-simulate", msg.theme.contrast === "high");
    html.classList.toggle("fc-simulate", msg.theme.contrast === "forced");
    if (msg.theme.tokens) {
      for (const [prop, value] of Object.entries(msg.theme.tokens)) {
        html.style.setProperty(prop, value);
      }
    }
  }
  emitState();
});

interface TypebookJsonHost extends HTMLElement {
  value: unknown;
  label: string | null;
  identity: string | null;
}

// Progressively enhance `<pre data-log="json">` blocks into Typebook's adaptive
// `<typebook-json>` viewer (already emitted at `/_reader/json-view.js`). The
// zero-script specimen keeps plain `<pre data-log="json">` intact.
async function upgradeRawJsonLogs(): Promise<void> {
  const preNodes = Array.from(
    document.querySelectorAll<HTMLPreElement>('pre[data-log="json"]'),
  );
  if (preNodes.length === 0) return;
  try {
    const readerJsonUrl = new URL("/_reader/json-view.js", window.location.href)
      .href;
    await import(readerJsonUrl);
  } catch {
    return;
  }
  if (!customElements.get("typebook-json")) return;
  for (const pre of preNodes) {
    const rawText = pre.textContent?.trim();
    if (!rawText) continue;
    let parsed: unknown;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      continue;
    }
    const viewer = document.createElement("typebook-json") as TypebookJsonHost;
    viewer.setAttribute("data-log", "json");
    viewer.label = null;
    viewer.identity =
      pre.closest<HTMLElement>("[data-row-id]")?.dataset.rowId ?? null;
    viewer.value = parsed;
    pre.replaceWith(viewer);
  }
}

syncRowVisibility();
void upgradeRawJsonLogs();
emitState();
