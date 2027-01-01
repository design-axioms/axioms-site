/**
 * Reusable cross-host tactile interaction buttons shared across proof frames.
 *
 * Uses the same keycap, platform-gesture, and directional-cluster idioms as
 * `@design-axioms/interaction`'s interactive pattern proofs (`axm-dismiss-proof`,
 * `axm-explore-proof`, and `/why/`'s modality proof), ready to consolidate into
 * `@design-axioms/instruments` (RFC 0005).
 */

// VS Code's integrated browser cancels Escape at window to dispatch editor
// shortcuts. Keep plain Escape inside the modal and leave its default action
// (including composition and cancelable close requests) to the browser.
export function preserveNativeEscape(dialog: HTMLDialogElement): void {
  dialog.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      !event.isComposing &&
      !event.altKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.shiftKey &&
      dialog.matches(":modal")
    ) {
      event.stopPropagation();
    }
  });
}

const SVG_NS = "http://www.w3.org/2000/svg";

function svgIcon(
  viewBox: string,
  elements: ReadonlyArray<{
    readonly tag: "path" | "circle";
    readonly attrs: Record<string, string>;
  }>,
  className = "hw-icon",
): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", className);
  svg.setAttribute("viewBox", viewBox);
  svg.setAttribute("fill", "none");
  svg.setAttribute("aria-hidden", "true");
  for (const spec of elements) {
    const node = document.createElementNS(SVG_NS, spec.tag);
    for (const [key, value] of Object.entries(spec.attrs)) {
      node.setAttribute(key, value);
    }
    svg.append(node);
  }
  return svg;
}

export function createKeycapButton(options: {
  readonly keycap: string;
  readonly label: string;
  readonly action?: string;
  readonly accent?: boolean;
  readonly onClick: () => void;
}): HTMLButtonElement {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = options.accent
    ? "hw-btn surface-action text-high border-interactive"
    : "hw-btn surface-card text-high border-interactive";
  if (options.action) btn.dataset.proofAction = options.action;

  const cap = document.createElement("kbd");
  cap.className = "keycap-face surface-workspace text-high border-interactive";

  cap.textContent = options.keycap;

  const text = document.createElement("span");
  text.textContent = options.label;

  btn.append(cap);
  if (options.label) btn.append(text);
  btn.addEventListener("click", options.onClick);
  return btn;
}

export type CloseRequestChannel =
  "Android Back" | "Xbox B" | "VoiceOver Z-scrub";

export function createPlatformDismissButtons(
  onTrigger: (channel: CloseRequestChannel) => void,
): HTMLButtonElement[] {
  const androidBtn = document.createElement("button");
  androidBtn.type = "button";
  androidBtn.className = "hw-btn surface-card text-high border-interactive";
  androidBtn.dataset.closeChannel = "Android Back";
  androidBtn.append(
    svgIcon("0 0 18 18", [
      {
        tag: "path",
        attrs: {
          d: "M2.5 3.5V14.5",
          stroke: "currentColor",
          "stroke-width": "1.5",
          "stroke-linecap": "round",
          opacity: "0.45",
        },
      },
      {
        tag: "path",
        attrs: {
          d: "M12 5L7 9L12 13",
          stroke: "currentColor",
          "stroke-width": "1.6",
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
        },
      },
      {
        tag: "path",
        attrs: {
          d: "M7.5 9H15.5",
          stroke: "currentColor",
          "stroke-width": "1.4",
          "stroke-linecap": "round",
          "stroke-dasharray": "2 2",
        },
      },
    ]),
    Object.assign(document.createElement("span"), {
      textContent: "Android Back",
    }),
  );
  androidBtn.addEventListener("click", () => onTrigger("Android Back"));

  const xboxBtn = document.createElement("button");
  xboxBtn.type = "button";
  xboxBtn.className = "hw-btn surface-card text-high border-interactive";
  xboxBtn.dataset.closeChannel = "Xbox B";
  const bCap = document.createElement("span");
  bCap.className = "xbox-b-cap";
  bCap.setAttribute("aria-hidden", "true");
  bCap.textContent = "B";
  xboxBtn.append(
    bCap,
    Object.assign(document.createElement("span"), { textContent: "Xbox B" }),
  );
  xboxBtn.addEventListener("click", () => onTrigger("Xbox B"));

  const voBtn = document.createElement("button");
  voBtn.type = "button";
  voBtn.className = "hw-btn surface-card text-high border-interactive";
  voBtn.dataset.closeChannel = "VoiceOver Z-scrub";
  voBtn.append(
    svgIcon("0 0 18 18", [
      {
        tag: "path",
        attrs: {
          d: "M3 4.5H14.5L4 13.5H15",
          stroke: "currentColor",
          "stroke-width": "1.6",
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
        },
      },
      {
        tag: "circle",
        attrs: { cx: "15", cy: "13.5", r: "1.4", fill: "currentColor" },
      },
    ]),
    Object.assign(document.createElement("span"), {
      textContent: "VoiceOver Z-scrub",
    }),
  );
  voBtn.addEventListener("click", () => onTrigger("VoiceOver Z-scrub"));

  return [androidBtn, xboxBtn, voBtn];
}

export function createArrowCluster(options: {
  readonly groupLabel: string;
  readonly prevLabel: string;
  readonly nextLabel: string;
  readonly onPrev: () => void;
  readonly onNext: () => void;
}): HTMLDivElement {
  const cluster = document.createElement("div");
  cluster.className = "dpad-cluster surface-card border-interactive";
  cluster.setAttribute("role", "group");
  cluster.setAttribute("aria-label", options.groupLabel);

  const prev = document.createElement("button");
  prev.type = "button";
  prev.className = "tab-btn text-high";
  prev.setAttribute("aria-label", options.prevLabel);
  prev.title = options.prevLabel;
  prev.append(
    svgIcon("0 0 16 16", [
      {
        tag: "path",
        attrs: {
          d: "M10 3.5L5.5 8L10 12.5",
          stroke: "currentColor",
          "stroke-width": "1.6",
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
        },
      },
    ]),
    Object.assign(document.createElement("span"), { textContent: "Prev" }),
  );
  prev.addEventListener("click", options.onPrev);

  const next = document.createElement("button");
  next.type = "button";
  next.className = "tab-btn text-high border-decorative";
  next.setAttribute("aria-label", options.nextLabel);
  next.title = options.nextLabel;
  next.append(
    Object.assign(document.createElement("span"), { textContent: "Next" }),
    svgIcon("0 0 16 16", [
      {
        tag: "path",
        attrs: {
          d: "M6 3.5L10.5 8L6 12.5",
          stroke: "currentColor",
          "stroke-width": "1.6",
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
        },
      },
    ]),
  );
  next.addEventListener("click", options.onNext);

  cluster.append(prev, next);
  return cluster;
}

export function createProofActionButton(options: {
  readonly label: string;
  readonly pressed?: boolean;
  readonly action?: string;
  readonly onClick: () => void;
}): HTMLButtonElement {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "mini-btn surface-workspace text-high border-interactive";
  btn.textContent = options.label;
  if (typeof options.pressed === "boolean") {
    btn.setAttribute("aria-pressed", String(options.pressed));
  }
  if (options.action) btn.dataset.proofAction = options.action;
  btn.addEventListener("click", options.onClick);
  return btn;
}
