import fs from "node:fs";
import path from "node:path";
import {
  classifyColorToken,
  escapeHtml,
  renderTokenPillHtml,
} from "@design-axioms/instruments/tokens";
import { readText, writeText, yamlFrontmatter } from "./io.ts";
import { injectManifestoDiagrams } from "./manifesto-diagrams.ts";

function relativizeEditorialHtmlLinks(
  markdown: string,
  depthPrefix: string,
): string {
  return markdown.replace(
    /href="\/(?!\/)([^"]+)"/g,
    (_m, target: string) => `href="${depthPrefix}${target}"`,
  );
}

function compileEditorialTokenPills(markdown: string): string {
  return markdown.replace(
    /<code\s+data-token="([^"]+)">([\s\S]*?)<\/code>/g,
    (_match, rawHint: string, rawLabel: string) => {
      const hint = rawHint
        .replaceAll("&lt;", "<")
        .replaceAll("&gt;", ">")
        .replaceAll("&quot;", '"')
        .replaceAll("&amp;", "&");
      const label = rawLabel
        .replaceAll("&lt;", "<")
        .replaceAll("&gt;", ">")
        .replaceAll("&quot;", '"')
        .replaceAll("&amp;", "&");
      const classified = classifyColorToken(hint);
      if (classified.kind !== "generic") {
        return renderTokenPillHtml(label, hint);
      }
      const clean = hint.trim().replace(/^\./, "");
      if (/^(data-axm|Switcher|Stack|Shelf|axiomatic-layout)/.test(clean)) {
        return `<span class="axm-token-pill axm-token-layout surface-workspace border-decorative"><span class="axm-token-mark text-subtle" aria-hidden="true">\u25a6</span><code class="text-high">${escapeHtml(label)}</code></span>`;
      }
      if (
        /^(popover|dialog|aria-|audit|CloseWatcher|moveBefore|target|<dialog>)/.test(
          clean,
        )
      ) {
        return `<span class="axm-token-pill axm-token-interaction surface-workspace border-decorative"><span class="axm-token-mark text-subtle" aria-hidden="true">\u25ce</span><code class="text-high">${escapeHtml(label)}</code></span>`;
      }
      return renderTokenPillHtml(label, hint);
    },
  );
}

export function stageEditorialPages(root: string, assembled: string): void {
  const pagesDir = path.join(assembled, "pages");
  fs.mkdirSync(pagesDir, { recursive: true });

  const pageDepths: ReadonlyArray<readonly [string, string]> = [
    ["home.md", ""],
    ["why.md", "../"],
    ["architecture.md", "../"],
    ["elements.md", "../"],
    ["api.md", "../"],
  ];
  for (const [name, prefix] of pageDepths) {
    const raw = readText(path.join(root, "src/pages", name));
    writeText(
      path.join(pagesDir, name),
      compileEditorialTokenPills(relativizeEditorialHtmlLinks(raw, prefix)),
    );
  }

  // Publish docs/MANIFESTO.md prose verbatim with quiet zero-JS architectural figures (0 KB JS).
  const manifestoProse = injectManifestoDiagrams(
    readText(path.join(root, "docs/MANIFESTO.md")).trimEnd(),
  );
  const manifestoColophon = [
    '<div class="editorial-colophon specimen-wide border-decorative text-subtle">',
    '  <a href="https://github.com/design-axioms">Axiomatic on GitHub</a>',
    '  <nav class="editorial-colophon-links" aria-label="Additional links">',
    '    <a href="../index.html">Overview</a>',
    '    <a href="../why/index.html">Field Guide</a>',
    '    <a href="../elements/index.html">HTML</a>',
    '    <a href="../architecture/index.html">Architecture</a>',
    '    <a href="../api/index.html">API Reference</a>',
    '    <a href="https://www.axioms.design/">Color v1 archive</a>',
    "  </nav>",
    "</div>",
  ].join("\n");

  const manifestoMd = [
    yamlFrontmatter({
      title: "Axiomatic Manifesto",
      navigationTitle: "Manifesto",
      permalink: "/manifesto/index.html",
      description:
        "Building on the web's portable semantics: why Axiomatic states surfaces, groups, and user intent so browsers and assistive technologies can project interfaces everywhere.",
      canonical: "https://axioms.design/manifesto/",
      layout: "editorial",
      section: "manifesto",
      category: "Foundations",
      stylesheets: ["assets/site.css"],
    }),
    manifestoProse,
    "",
    manifestoColophon,
    "",
  ].join("\n");
  writeText(path.join(pagesDir, "manifesto.md"), manifestoMd);
}
