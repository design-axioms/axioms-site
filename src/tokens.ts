/**
 * Self-demonstrating token pills, live APCA contrast badges, build-time Shiki
 * dual-theme syntax rendering, and YAML accessibility-tree highlighting.
 *
 * All DOM updates use safe element creation / textContent (no raw HTML injection).
 */
import type { HighlightedSnippet } from "./snippets.generated.ts";

export type ApcaStatus = "met" | "close" | "unmet" | "info";

/**
 * Render an APCA contrast badge matching Color guide's ApcaBadge.vue
 * (clean geometric circle-check / tilde / warning-triangle SVG + Lc value).
 */
export function renderApcaBadge(
  host: HTMLElement,
  value: number,
  options?: {
    readonly target?: number;
    readonly label?: string;
    readonly status?: ApcaStatus;
  },
): void {
  const rounded = Math.round(value);
  const target = options?.target;
  const status: ApcaStatus =
    options?.status ??
    (!target
      ? "info"
      : rounded >= target
        ? "met"
        : rounded >= target * 0.9
          ? "close"
          : "unmet");

  host.className = `apca-badge apca-${status}`;
  host.title = `APCA Lc ${rounded}${target ? ` (target: Lc ${target})` : ""}`;

  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("class", "apca-icon");
  svg.setAttribute("viewBox", "0 0 12 12");
  svg.setAttribute("fill", "none");
  svg.setAttribute("aria-hidden", "true");

  if (status === "met") {
    const circle = document.createElementNS(svgNS, "circle");
    circle.setAttribute("cx", "6");
    circle.setAttribute("cy", "6");
    circle.setAttribute("r", "5");
    circle.setAttribute("stroke", "currentColor");
    circle.setAttribute("stroke-width", "1.2");
    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("d", "M3.5 6L5.5 8L8.5 4");
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "1.3");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
    svg.append(circle, path);
  } else if (status === "close") {
    const circle = document.createElementNS(svgNS, "circle");
    circle.setAttribute("cx", "6");
    circle.setAttribute("cy", "6");
    circle.setAttribute("r", "5");
    circle.setAttribute("stroke", "currentColor");
    circle.setAttribute("stroke-width", "1.2");
    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("d", "M4 6.5Q6 5 8 6.5");
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "1.3");
    path.setAttribute("stroke-linecap", "round");
    svg.append(circle, path);
  } else {
    const tri = document.createElementNS(svgNS, "path");
    tri.setAttribute("d", "M6 1.5L11 10.5H1Z");
    tri.setAttribute("stroke", "currentColor");
    tri.setAttribute("stroke-width", "1.2");
    tri.setAttribute("stroke-linejoin", "round");
    const line = document.createElementNS(svgNS, "path");
    line.setAttribute("d", "M6 5.2V7.2");
    line.setAttribute("stroke", "currentColor");
    line.setAttribute("stroke-width", "1.3");
    line.setAttribute("stroke-linecap", "round");
    const dot = document.createElementNS(svgNS, "circle");
    dot.setAttribute("cx", "6");
    dot.setAttribute("cy", "8.8");
    dot.setAttribute("r", "0.65");
    dot.setAttribute("fill", "currentColor");
    svg.append(tri, line, dot);
  }

  const valSpan = document.createElement("span");
  valSpan.className = "apca-value";
  valSpan.textContent = `Lc ${rounded}`;

  host.replaceChildren(svg, valSpan);

  if (options?.label) {
    const lblSpan = document.createElement("span");
    lblSpan.className = "apca-label";
    lblSpan.textContent = options.label;
    host.append(lblSpan);
  }
}

type TokenKind =
  "surface" | "text" | "border" | "hue" | "layout" | "interaction" | "generic";

function classifyToken(raw: string): {
  kind: TokenKind;
  bareClass: string | null;
} {
  const clean = raw.trim().replace(/^\./, "");
  if (/^surface-[\w-]+$/.test(clean))
    return { kind: "surface", bareClass: clean };
  if (/^text-[\w-]+$/.test(clean)) return { kind: "text", bareClass: clean };
  if (/^border-[\w-]+$/.test(clean))
    return { kind: "border", bareClass: clean };
  if (/^hue-[\w-]+$/.test(clean)) return { kind: "hue", bareClass: clean };
  if (/^(data-axm|Switcher|Stack|Shelf|axiomatic-layout)/.test(clean)) {
    return { kind: "layout", bareClass: null };
  }
  if (
    /^(popover|aria-|createReturnPolicy|watchCloseRequest|installAdjust|installReorder|auditSnapshot)/.test(
      clean,
    )
  ) {
    return { kind: "interaction", bareClass: null };
  }
  return { kind: "generic", bareClass: null };
}

/**
 * Build a self-demonstrating inline token pill.
 * Color tokens literally wear their live @design-axioms/color class!
 */
export function createTokenPill(
  displayText: string,
  tokenHint?: string,
): HTMLSpanElement {
  const { kind, bareClass } = classifyToken(tokenHint ?? displayText);
  const pill = document.createElement("span");

  if (kind === "surface" && bareClass) {
    pill.className = `axm-token-pill axm-token-surface ${bareClass} border-decorative`;
    const code = document.createElement("code");
    code.className = "text-high";
    code.textContent = displayText;
    pill.append(code);
    return pill;
  }

  if (kind === "hue" && bareClass) {
    pill.className = `axm-token-pill axm-token-hue surface-card ${bareClass} border-decorative`;
    const code = document.createElement("code");
    code.className = "text-high";
    code.textContent = displayText;
    pill.append(code);
    return pill;
  }

  if (kind === "text" && bareClass) {
    pill.className =
      "axm-token-pill axm-token-text surface-card border-decorative";
    const glyph = document.createElement("span");
    glyph.className = `axm-token-glyph ${bareClass}`;
    glyph.setAttribute("aria-hidden", "true");
    glyph.textContent = "A";
    const code = document.createElement("code");
    code.className = "text-strong";
    code.textContent = displayText;
    pill.append(glyph, code);
    return pill;
  }

  if (kind === "border" && bareClass) {
    pill.className =
      "axm-token-pill axm-token-border surface-card border-decorative";
    const swatch = document.createElement("span");
    swatch.className = `axm-token-swatch ${bareClass}`;
    swatch.setAttribute("aria-hidden", "true");
    const code = document.createElement("code");
    code.className = "text-strong";
    code.textContent = displayText;
    pill.append(swatch, code);
    return pill;
  }

  if (kind === "layout") {
    pill.className =
      "axm-token-pill axm-token-layout surface-workspace border-decorative";
    const icon = document.createElement("span");
    icon.className = "axm-token-mark text-subtle";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "\u25a6";
    const code = document.createElement("code");
    code.className = "text-high";
    code.textContent = displayText;
    pill.append(icon, code);
    return pill;
  }

  if (kind === "interaction") {
    pill.className =
      "axm-token-pill axm-token-interaction surface-workspace border-decorative";
    const icon = document.createElement("span");
    icon.className = "axm-token-mark text-subtle";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "\u25ce";
    const code = document.createElement("code");
    code.className = "text-high";
    code.textContent = displayText;
    pill.append(icon, code);
    return pill;
  }

  pill.className = "axm-token-pill surface-workspace border-decorative";
  const code = document.createElement("code");
  code.className = "text-strong";
  code.textContent = displayText;
  pill.append(code);
  return pill;
}

/**
 * Upgrade every `<code data-token>` in the document into a live self-wearing token pill.
 */
export function enhanceTokenPills(root: ParentNode = document): void {
  const nodes = [...root.querySelectorAll<HTMLElement>("code[data-token]")];
  for (const el of nodes) {
    const label = el.textContent ?? "";
    const hint = el.dataset.token || label;
    const pill = createTokenPill(label, hint);
    el.replaceWith(pill);
  }
}

function makeSyntaxSpan(
  text: string,
  light?: string,
  dark?: string,
): HTMLSpanElement {
  const span = document.createElement("span");
  span.className = "syn-tok";
  if (light) span.style.setProperty("--syn-light", light);
  if (dark) span.style.setProperty("--syn-dark", dark);
  span.textContent = text;
  return span;
}

// Color classes inside string tokens wear their real live @design-axioms/color pill!
const COLOR_CLASS_RE = /(\b(?:surface|text|border|hue)-[\w-]+)/g;

/**
 * Render a pre-highlighted Shiki snippet with native CSS light-dark() syntax
 * colors, live self-wearing Color token pills inside class strings, and
 * data-source-target hooks for linked card <-> code highlighting.
 */
export function renderHighlightedSnippet(
  pre: HTMLPreElement,
  snippet: HighlightedSnippet,
): void {
  const codeEl = document.createElement("code");
  codeEl.className = `lang-${snippet.lang}`;

  for (const line of snippet.lines) {
    const row = document.createElement("span");
    row.className = "code-line";
    if (line.target) row.dataset.sourceTarget = line.target;

    for (const tok of line.tokens) {
      if (snippet.lang === "html" && COLOR_CLASS_RE.test(tok.text)) {
        COLOR_CLASS_RE.lastIndex = 0;
        const parts = tok.text.split(COLOR_CLASS_RE);
        for (const part of parts) {
          if (!part) continue;
          if (COLOR_CLASS_RE.test(part)) {
            COLOR_CLASS_RE.lastIndex = 0;
            const { kind, bareClass } = classifyToken(part);
            const pill = document.createElement("span");
            if (kind === "surface" && bareClass) {
              pill.className = `code-pill ${bareClass} text-high border-decorative`;
            } else if (kind === "hue" && bareClass) {
              pill.className = `code-pill surface-card ${bareClass} text-high border-decorative`;
            } else if (kind === "text" && bareClass) {
              pill.className = `code-pill surface-card ${bareClass} border-decorative`;
            } else if (kind === "border" && bareClass) {
              pill.className = `code-pill surface-card text-high ${bareClass}`;
            } else {
              pill.className =
                "code-pill surface-workspace text-high border-decorative";
            }
            pill.textContent = part;
            row.append(pill);
          } else {
            row.append(makeSyntaxSpan(part, tok.light, tok.dark));
          }
        }
      } else {
        row.append(makeSyntaxSpan(tok.text, tok.light, tok.dark));
      }
    }

    row.append(document.createTextNode("\n"));
    codeEl.append(row);
  }

  pre.replaceChildren(codeEl);
}

/**
 * Lightweight syntax highlighter for dynamic accessibility-tree YAML in the Agent lens.
 * Uses the exact same github-light / github-dark light-dark() palette as Shiki snippets.
 */
export function renderHighlightedYaml(pre: HTMLPreElement, yaml: string): void {
  const codeEl = document.createElement("code");
  codeEl.className = "lang-yaml";

  const lines = yaml.split("\n");
  for (const line of lines) {
    const row = document.createElement("span");
    row.className = "code-line";

    // Match: indent, "- ", role, optional "quoted name", optional [attrs], optional ":"
    const m = /^(\s*)(-\s+)([a-zA-Z0-9_-]+)(.*)$/.exec(line);
    if (!m) {
      row.append(makeSyntaxSpan(line, "#525B66", "#98A4B3"));
    } else {
      const [, indent, dash, role, rest] = m;
      if (indent) row.append(document.createTextNode(indent));
      row.append(makeSyntaxSpan(dash!, "#525B66", "#98A4B3"));
      row.append(makeSyntaxSpan(role!, "#166534", "#85E89D"));

      if (rest) {
        const restParts = rest.split(/("(?:[^"\\]|\\.)*"|\[[^\]]+\]|:)/g);
        for (const part of restParts) {
          if (!part) continue;
          if (part.startsWith('"')) {
            row.append(makeSyntaxSpan(part, "#032F62", "#9ECBFF"));
          } else if (part.startsWith("[")) {
            row.append(makeSyntaxSpan(part, "#6F42C1", "#B392F0"));
          } else if (part === ":") {
            row.append(makeSyntaxSpan(part, "#525B66", "#98A4B3"));
          } else {
            row.append(document.createTextNode(part));
          }
        }
      }
    }

    row.append(document.createTextNode("\n"));
    codeEl.append(row);
  }

  pre.replaceChildren(codeEl);
}

/**
 * Render live audit lines with semantic [PASS] / [FAIL] / [WARN] syntax color accents.
 */
export function renderHighlightedAudit(
  pre: HTMLPreElement,
  lines: ReadonlyArray<string>,
): void {
  const codeEl = document.createElement("code");
  for (const line of lines) {
    const row = document.createElement("span");
    row.className = "code-line";
    const parts = line.split(/(\[(?:PASS|FAIL|WARN|NOT-PROBED)\])/g);
    for (const part of parts) {
      if (!part) continue;
      if (part === "[FAIL]") {
        row.append(makeSyntaxSpan(part, "#B91C1C", "#FCA5A5"));
      } else if (part === "[PASS]") {
        row.append(makeSyntaxSpan(part, "#166534", "#86EFAC"));
      } else if (part === "[WARN]") {
        row.append(makeSyntaxSpan(part, "#92400E", "#FCD34D"));
      } else {
        row.append(document.createTextNode(part));
      }
    }
    row.append(document.createTextNode("\n"));
    codeEl.append(row);
  }
  pre.replaceChildren(codeEl);
}

/**
 * Safely render inline prose containing backtick-wrapped code (`foo()`) and
 * double-bracketed keycaps ([[Esc]]) into real <code> / <kbd> DOM nodes.
 * Zero innerHTML — safe against injection and keeps code typography uniform.
 */
export function setRichText(el: HTMLElement, text: string): void {
  const frag = document.createDocumentFragment();
  const re = /(`[^`]+`|\[\[[^\]]+\]\])/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    if (match.index > last) {
      frag.append(document.createTextNode(text.slice(last, match.index)));
    }
    const token = match[0];
    if (token.startsWith("`")) {
      const code = document.createElement("code");
      code.textContent = token.slice(1, -1);
      frag.append(code);
    } else {
      const kbd = document.createElement("kbd");
      kbd.className = "inline-kbd surface-card text-high border-interactive";
      kbd.textContent = token.slice(2, -2);
      frag.append(kbd);
    }
    last = match.index + token.length;
  }
  if (last < text.length) {
    frag.append(document.createTextNode(text.slice(last)));
  }
  el.replaceChildren(frag);
}
