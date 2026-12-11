/**
 * Build-time Shiki dual-theme syntax rendering, YAML accessibility-tree
 * highlighting, rich inline text helpers, and re-exported APCA / token pill
 * helpers from `@design-axioms/color-ui/tokens`.
 *
 * All DOM updates use safe element creation / textContent (no raw HTML injection).
 */
import {
  classifyColorToken,
  createTokenPill,
  renderApcaBadge,
  type ApcaStatus,
} from "@design-axioms/color-ui/tokens";
import type { HighlightedSnippet } from "./snippets.generated.ts";

export { createTokenPill, renderApcaBadge };
export type { ApcaStatus };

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
            const { kind, bareClass } = classifyColorToken(part);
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
