/**
 * Stages unified editorial pages, Layout docs + labs, and Interaction docs +
 * isolated Layer 2 Rig from pinned submodules into `.assembled/` (gitignored).
 *
 * Never mutates `pillars/layout` or `pillars/interaction` and never commits
 * duplicated pillar content into `axioms-site`.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import {
  classifyColorToken,
  escapeHtml,
  renderTokenPillHtml,
} from "@design-axioms/color-ui/tokens";
import { compileColorDocPage } from "@design-axioms/color-ui/compile";
import { build as esbuild } from "esbuild";
import { createHighlighter } from "shiki";

const LAYOUT_REPO = "https://github.com/design-axioms/axiomatic-layout";
const INTERACTION_REPO =
  "https://github.com/design-axioms/axiomatic-interaction";

const LAYOUT_PIN = "e4089ae";
const INTERACTION_PIN = "2e0f130";

function writeText(target: string, content: string): void {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content, "utf8");
}

function readText(target: string): string {
  return fs.readFileSync(target, "utf8");
}

function yamlFrontmatter(entries: Record<string, unknown>): string {
  const lines: string[] = ["---"];
  for (const [key, value] of Object.entries(entries)) {
    if (value === undefined) continue;
    if (typeof value === "string") {
      lines.push(`${key}: ${JSON.stringify(value)}`);
    } else if (Array.isArray(value)) {
      lines.push(`${key}:`);
      for (const item of value) {
        lines.push(`  - ${JSON.stringify(item)}`);
      }
    } else if (typeof value === "object" && value !== null) {
      lines.push(`${key}:`);
      for (const [k, v] of Object.entries(value as Record<string, string>)) {
        lines.push(`  ${JSON.stringify(k)}: ${JSON.stringify(v)}`);
      }
    }
  }
  lines.push("---", "");
  return lines.join("\n");
}

function assertSubmodulesPresent(root: string): void {
  const colorIndex = path.join(root, "pillars/color/docs/index.md");
  const layoutIndex = path.join(root, "pillars/layout/documentation/index.md");
  const interactionIndex = path.join(
    root,
    "pillars/interaction/documentation/index.md",
  );
  if (
    !fs.existsSync(colorIndex) ||
    !fs.existsSync(layoutIndex) ||
    !fs.existsSync(interactionIndex)
  ) {
    throw new Error(
      "Pinned pillar submodules are missing. Run `git submodule update --init --recursive` before building.",
    );
  }
}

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

function stageEditorialPages(root: string, assembled: string): void {
  const pagesDir = path.join(assembled, "pages");
  fs.mkdirSync(pagesDir, { recursive: true });

  const pageDepths: ReadonlyArray<readonly [string, string]> = [
    ["home.md", ""],
    ["why.md", "../"],
    ["architecture.md", "../"],
    ["api.md", "../"],
  ];
  for (const [name, prefix] of pageDepths) {
    const raw = readText(path.join(root, "src/pages", name));
    writeText(
      path.join(pagesDir, name),
      compileEditorialTokenPills(relativizeEditorialHtmlLinks(raw, prefix)),
    );
  }

  // Publish docs/MANIFESTO.md verbatim (zero prose edits, zero em dashes, 0 KB theme/shell JS).
  const manifestoProse = readText(
    path.join(root, "docs/MANIFESTO.md"),
  ).trimEnd();
  const manifestoColophon = [
    '<div class="editorial-colophon specimen-wide border-decorative text-subtle">',
    '  <a href="https://github.com/design-axioms">Axiomatic on GitHub</a>',
    '  <nav class="editorial-colophon-links" aria-label="Additional links">',
    '    <a href="../why/index.html">Field Guide</a>',
    '    <a href="../architecture/index.html">Architecture &amp; Seams</a>',
    '    <a href="../layout/index.html">Layout</a>',
    '    <a href="../interaction/index.html">Interaction</a>',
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

function rewriteLayoutChapter(raw: string): {
  readonly markdown: string;
  readonly usesExamplesScript: boolean;
} {
  const usesExamplesScript = raw.includes("layout-examples.js");
  const markdown = raw
    // Strip inline <script> / <link rel="modulepreload"> tags; load via Typebook frontmatter scripts.
    .replace(
      /\n?<script\s+type="module"\s+src="\/_media\/documentation\/components\/layout-examples\.js"><\/script>/g,
      "",
    )
    .replace(
      /\n?<link\s+rel="modulepreload"\s+href="\/_media\/experiments\/01-reading-path\/composition\.js">/g,
      "",
    )
    // Rewrite standalone lab & study links to mounted /layout/... routes.
    .replace(
      /\]\(\/_media\/documentation\/playground\/index\.html\)/g,
      "](/layout/playground/index.html)",
    )
    .replace(
      /\]\(\/_media\/documentation\/bring-your-own-content\/index\.html\)/g,
      "](/layout/byoc/index.html)",
    )
    .replace(
      /\]\(\/_media\/experiments\/01-reading-path\/index\.html\)/g,
      "](/layout/studies/reading-path/index.html)",
    )
    .replace(
      /\]\(source:experiments\/01-reading-path\/composition\.js\)/g,
      `](${LAYOUT_REPO}/blob/${LAYOUT_PIN}/experiments/01-reading-path/composition.js)`,
    )
    .replace(
      /\]\(\/studies\/showcase\/(#[^)]+)?\)/g,
      "](/layout/studies/showcase/index.html$1)",
    )
    .replace(
      /\]\(\/studies\/sizing\/(#[^)]+)?\)/g,
      "](/layout/studies/sizing/index.html$1)",
    )
    // Rewrite Typebook API module links to package-scoped routes.
    .replace(/\]\(\/modules\/index\.html\)/g, "](/modules/layout.html)")
    .replace(/\]\(\/modules\/more\.html\)/g, "](/modules/layout/more.html)")
    .replace(/\]\(\/modules\/inline\.html\)/g, "](/modules/layout/inline.html)")
    // Rewrite repo-only doc links to pinned upstream GitHub commit.
    .replace(
      /\]\(\.\.\/README\.md(#[^)]+)?\)/g,
      `](${LAYOUT_REPO}/blob/${LAYOUT_PIN}/documentation/README.md$1)`,
    )
    .replace(
      /\]\(\.\.\/\.\.\/packages\/layout\/README\.md\)/g,
      `](${LAYOUT_REPO}/blob/${LAYOUT_PIN}/packages/layout/README.md)`,
    );

  return { markdown: markdown.trimEnd() + "\n", usesExamplesScript };
}

function rewriteLayoutResearch(raw: string): string {
  return (
    raw
      .replace(
        /\]\(CSS-FIRST-AXIOMS\.md(#[^)]+)?\)/g,
        "](css-first-axioms.md$1)",
      )
      .replace(
        /\]\(CSS-FIRST-RUNTIME\.md(#[^)]+)?\)/g,
        "](css-first-runtime.md$1)",
      )
      .replace(
        /\]\(SIZING-AND-COMPOSITION\.md(#[^)]+)?\)/g,
        "](sizing-and-composition.md$1)",
      )
      .replace(
        /\]\(\.\.\/(packages|documentation|experiments|tests|scripts)\/([^)#]+)(#[^)]+)?\)/g,
        `](${LAYOUT_REPO}/blob/${LAYOUT_PIN}/$1/$2$3)`,
      )
      .trimEnd() + "\n"
  );
}

function stageLayoutPillar(root: string, assembled: string): void {
  const layoutRoot = path.join(root, "pillars/layout");
  const outDocs = path.join(assembled, "layout");
  const outPassthrough = path.join(assembled, "passthrough/layout");

  // 1. Copy shared layout-examples.js into passthrough media (keeps ../playground/index.html relative URL intact).
  const mediaOut = path.join(outPassthrough, "media/layout-examples.js");
  fs.mkdirSync(path.dirname(mediaOut), { recursive: true });
  fs.copyFileSync(
    path.join(layoutRoot, "documentation/components/layout-examples.js"),
    mediaOut,
  );

  // 2. Layout Overview page with Diátaxis children nav.
  const overviewRaw = readText(path.join(layoutRoot, "documentation/index.md"))
    .replace(/\]\(onboarding\/([^)]+)\)/g, "](getting-started/$1)")
    .replace(
      /\]\(\/_media\/documentation\/playground\/index\.html\)/g,
      "](/layout/playground/index.html)",
    )
    .replace(
      /\]\(\/studies\/showcase\/\)/g,
      "](/layout/studies/showcase/index.html)",
    )
    .replace(
      /\]\(\/studies\/sizing\/\)/g,
      "](/layout/studies/sizing/index.html)",
    )
    .trimEnd();

  const researchAndApiSection = [
    "",
    "## Research essays & API",
    "",
    "- [CSS-First Axioms](research/css-first-axioms.md) — implementation baseline and CSS-first ownership boundaries.",
    "- [CSS-First Runtime](research/css-first-runtime.md) — minimal coordination architecture for `Switcher`, `PairList`, `Shell`, and `More`.",
    "- [Sizing & Composition](research/sizing-and-composition.md) — equal tracks, readable text ceilings, and disclosure studies.",
    "- [Bring your own content](/layout/byoc/index.html) — standalone experiment applying `@design-axioms/layout` to application-owned HTML.",
    "- [Layout TypeScript API](/api/index.html) — exported types and functions for `@design-axioms/layout`, `/more`, and `/inline`.",
    "",
  ].join("\n");

  const layoutOverview =
    yamlFrontmatter({
      title: "Axiomatic Layout",
      navigationTitle: "Overview",
      permalink: "/layout/index.html",
      layout: "reader",
      section: "layout",
      category: "Layout",
      children: {
        "Compose a hierarchy": "getting-started/index.md",
        "Keep relationships through change":
          "getting-started/changing-space.md",
        "Try a real composition": "getting-started/investigation.md",
        "Action bars with Switcher": "getting-started/native-actions.md",
        "Nested groups, allocation, and PairList":
          "getting-started/nested-groups.md",
        "Shells, overflow, and inline breaking":
          "getting-started/shells-and-overflow.md",
        "CSS-First Axioms": "research/css-first-axioms.md",
        "CSS-First Runtime": "research/css-first-runtime.md",
        "Sizing & Composition": "research/sizing-and-composition.md",
      },
    }) +
    overviewRaw +
    "\n" +
    researchAndApiSection;

  writeText(path.join(outDocs, "index.md"), layoutOverview);

  // 3. Layout Getting Started chapters.
  const chapters: ReadonlyArray<readonly [string, string]> = [
    ["index", "Compose a hierarchy"],
    ["changing-space", "Keep relationships through change"],
    ["investigation", "Try a real composition"],
    ["native-actions", "Action bars with Switcher"],
    ["nested-groups", "Nested groups, allocation, and PairList"],
    ["shells-and-overflow", "Shells, overflow, and inline breaking"],
  ];

  for (const [id, title] of chapters) {
    const source = readText(
      path.join(layoutRoot, "documentation/onboarding", `${id}.md`),
    );
    const { markdown, usesExamplesScript } = rewriteLayoutChapter(source);
    const fm = yamlFrontmatter({
      title,
      permalink: `/layout/getting-started/${id}.html`,
      layout: "reader",
      section: "layout",
      ...(usesExamplesScript
        ? { scripts: ["layout/media/layout-examples.js"] }
        : {}),
    });
    writeText(path.join(outDocs, "getting-started", `${id}.md`), fm + markdown);
  }

  // 4. Layout Research essays.
  const essays: ReadonlyArray<readonly [string, string, string]> = [
    ["CSS-FIRST-AXIOMS.md", "css-first-axioms", "CSS-First Axioms"],
    ["CSS-FIRST-RUNTIME.md", "css-first-runtime", "CSS-First Runtime"],
    [
      "SIZING-AND-COMPOSITION.md",
      "sizing-and-composition",
      "Sizing & Composition",
    ],
  ];

  for (const [filename, slug, title] of essays) {
    const source = readText(path.join(layoutRoot, "research", filename));
    const fm = yamlFrontmatter({
      title,
      permalink: `/layout/research/${slug}.html`,
      layout: "reader",
      section: "layout",
    });
    writeText(
      path.join(outDocs, "research", `${slug}.md`),
      fm + rewriteLayoutResearch(source),
    );
  }

  // 5. Standalone Lab: Playground (/layout/playground/)
  const playgroundOut = path.join(outPassthrough, "playground");
  fs.cpSync(path.join(layoutRoot, "documentation/playground"), playgroundOut, {
    recursive: true,
  });
  const playgroundHtmlPath = path.join(playgroundOut, "index.html");
  const playgroundHtml = readText(playgroundHtmlPath)
    .replaceAll("../../../_reader/fonts/", "../../_reader/fonts/")
    .replace('href="../../../index.html"', 'href="../index.html"')
    .replace(
      'src="../components/layout-examples.js"',
      'src="../media/layout-examples.js"',
    );
  writeText(playgroundHtmlPath, playgroundHtml);

  // 6. Standalone Lab: Bring Your Own Content (/layout/byoc/)
  const byocOut = path.join(outPassthrough, "byoc");
  fs.cpSync(
    path.join(layoutRoot, "documentation/bring-your-own-content"),
    byocOut,
    { recursive: true },
  );
  const byocHtmlPath = path.join(byocOut, "index.html");
  writeText(
    byocHtmlPath,
    readText(byocHtmlPath).replace(
      'href="../../../index.html"',
      'href="../index.html"',
    ),
  );
  for (const cssFile of ["experiment.css", "checks.css"]) {
    const cssPath = path.join(byocOut, cssFile);
    writeText(
      cssPath,
      readText(cssPath).replaceAll(
        "../../../_reader/fonts/",
        "../../_reader/fonts/",
      ),
    );
  }

  // 7. Standalone Study: Reading Path (/layout/studies/reading-path/)
  const readingPathOut = path.join(outPassthrough, "studies/reading-path");
  fs.mkdirSync(readingPathOut, { recursive: true });
  for (const file of ["composition.js", "study.css", "study.js"]) {
    fs.copyFileSync(
      path.join(layoutRoot, "experiments/01-reading-path", file),
      path.join(readingPathOut, file),
    );
  }
  writeText(
    path.join(readingPathOut, "index.html"),
    readText(path.join(layoutRoot, "experiments/01-reading-path/index.html"))
      .replace('href="../../../index.html"', 'href="../../index.html"')
      .replace(
        'href="README.md"',
        `href="${LAYOUT_REPO}/blob/${LAYOUT_PIN}/experiments/01-reading-path/README.md"`,
      ),
  );

  // 8. Standalone Study: Sizing (/layout/studies/sizing/) — keeps .comparison monospace ch stage sealed.
  const sizingOut = path.join(outPassthrough, "studies/sizing/index.html");
  execFileSync(
    process.execPath,
    [
      path.join(layoutRoot, "experiments/08-allocation-disclosure/build.ts"),
      sizingOut,
    ],
    { cwd: root, stdio: "inherit" },
  );

  // 9. Standalone Study: Architecture Showcase (/layout/studies/showcase/)
  const showcaseOut = path.join(outPassthrough, "studies/showcase/index.html");
  execFileSync(
    process.execPath,
    [
      path.join(layoutRoot, "experiments/09-architecture-showcase/build.ts"),
      showcaseOut,
    ],
    { cwd: root, stdio: "inherit" },
  );
  // Inject relative Geist @font-face paths pointing 3 levels up to /_reader/fonts/.
  const showcaseHtml = readText(showcaseOut);
  if (!showcaseHtml.includes("Geist-Variable.woff2")) {
    const fontFace = (family: string, file: string) =>
      `@font-face{font-family:"${family}";src:${"url"}("../../../_reader/fonts/${file}") format("woff2");font-style:normal;font-weight:100 900;font-display:optional}`;
    const geistCss = [
      fontFace("Geist", "Geist-Variable.woff2"),
      fontFace("Geist Mono", "GeistMono-Variable.woff2"),
    ].join("\n");
    writeText(
      showcaseOut,
      showcaseHtml.replace("<style>", `<style>${geistCss}\n`),
    );
  }
}

function loadInteractionDoc(interactionRoot: string, filename: string): string {
  const raw = readText(path.join(interactionRoot, "docs", filename));
  return raw
    .replace(/\]\(\.\/PATTERNS\.md(#[^)]+)?\)/g, "](patterns.md$1)")
    .replace(
      /\]\(\.\/LAYER-2-PROTOCOL\.md(#[^)]+)?\)/g,
      "](layer2-protocol.md$1)",
    )
    .replace(/\]\(\.\/LAYER-2-EVIDENCE\.md(#[^)]+)?\)/g, "](verification.md$1)")
    .replace(/\]\(\.\/MODALITY-STUDY\.md(#[^)]+)?\)/g, "](modality-study.md$1)")
    .replace(
      /\]\(\.\.\/layer2\/index\.html\)/g,
      "](/interaction/rig/index.html)",
    )
    .replace(
      /\]\(\.\.\/packages\/interaction\/auditor\.ts\)/g,
      "](/files/pillars/interaction/packages/interaction/auditor.ts.html)",
    )
    .replace(
      /\]\(\.\.\/scripts\/layer2-ci\/\)/g,
      `](${INTERACTION_REPO}/tree/${INTERACTION_PIN}/scripts/layer2-ci)`,
    )
    .replace(
      /\]\(\.\.\/(packages|\.github|scripts|bin)\/([^)#]+)(#[^)]+)?\)/g,
      `](${INTERACTION_REPO}/blob/${INTERACTION_PIN}/$1/$2$3)`,
    );
}

function insertAfterSectionIntro(
  markdown: string,
  headingPrefix: string,
  widgetMarkup: string,
): string {
  const headingIdx = markdown.indexOf(headingPrefix);
  if (headingIdx === -1) {
    throw new Error(
      `Could not locate "${headingPrefix}" in pillars/interaction/docs/PATTERNS.md`,
    );
  }
  const nextBreak = markdown.indexOf("\n\n", headingIdx);
  if (nextBreak === -1) return `${markdown}\n\n${widgetMarkup}\n`;
  const afterIntro = markdown.indexOf("\n\n", nextBreak + 2);
  const insertPos = afterIntro === -1 ? markdown.length : afterIntro;
  return `${markdown.slice(0, insertPos)}\n\n${widgetMarkup}${markdown.slice(insertPos)}`;
}

async function stageInteractionPillar(
  root: string,
  assembled: string,
): Promise<void> {
  const interactionRoot = path.join(root, "pillars/interaction");
  const outDocs = path.join(assembled, "interaction");
  const outPassthrough = path.join(assembled, "passthrough/interaction");

  // 1. Copy interaction-proofs.js into passthrough media.
  const mediaOut = path.join(outPassthrough, "media/interaction-proofs.js");
  fs.mkdirSync(path.dirname(mediaOut), { recursive: true });
  fs.copyFileSync(
    path.join(
      interactionRoot,
      "documentation/components/interaction-proofs.js",
    ),
    mediaOut,
  );

  // 2. Interaction Overview page with Diátaxis children nav.
  const overviewBody = readText(
    path.join(interactionRoot, "documentation/index.md"),
  )
    .replace(/\]\(\/rig\/index\.html\)/g, "](/interaction/rig/index.html)")
    .replace(/\]\(guides\/index\.md\)/g, "](#quick-start-5-minutes)")
    .replace(/\]\(guides\/([^)]+)\)/g, "]($1)")
    .replace(
      "Explore the published exports in the API tab (`index`, `playwright`, `auditor`).",
      "Explore the published exports in the [API Reference](/api/index.html) (`interaction`, `interaction/playwright`, `interaction/auditor`).",
    )
    .trimEnd();

  writeText(
    path.join(outDocs, "index.md"),
    yamlFrontmatter({
      title: "Axiomatic Interaction",
      navigationTitle: "Overview",
      permalink: "/interaction/index.html",
      layout: "reader",
      section: "interaction",
      category: "Interaction",
      children: {
        "Interactive Patterns Cookbook": "patterns.md",
        "Playwright Auditor & 10 Rules": "auditor.md",
        "Verification Ledger": "verification.md",
        "Layer 2 Physical-Device Protocol": "layer2-protocol.md",
        "6-Projection Modality Study": "modality-study.md",
      },
    }) +
      overviewBody +
      "\n",
  );

  // 3. Interactive Patterns Cookbook (with 3 live proofs from interaction-proofs.js).
  let patternsMd = loadInteractionDoc(interactionRoot, "PATTERNS.md");
  patternsMd = insertAfterSectionIntro(
    patternsMd,
    "## 2. Overlays and Platform Close Requests",
    "<axm-dismiss-proof></axm-dismiss-proof>",
  );
  patternsMd = insertAfterSectionIntro(
    patternsMd,
    "## 5. List Reordering Without Losing Focus",
    'Try both focus-continuity failure modes below — trigger disappearance on resize (§3) and native `disabled` at a list boundary (§5):\n\n<axm-focus-proof scene="trigger"></axm-focus-proof>',
  );
  patternsMd = insertAfterSectionIntro(
    patternsMd,
    "## 6. Exploration vs. Commitment",
    "<axm-explore-proof></axm-explore-proof>",
  );

  writeText(
    path.join(outDocs, "patterns.md"),
    yamlFrontmatter({
      title: "Interactive Patterns Cookbook",
      navigationTitle: "Patterns",
      permalink: "/interaction/patterns/index.html",
      layout: "reader",
      section: "interaction",
      scripts: ["interaction/media/interaction-proofs.js"],
    }) +
      patternsMd.trimEnd() +
      "\n",
  );

  // 4. Playwright Auditor & 10 Rules.
  const auditorBody = readText(
    path.join(interactionRoot, "documentation/guides/auditor.md"),
  )
    .replace(
      /\]\(\.\.\/\.\.\/packages\/interaction\/auditor\.ts\)/g,
      "](/files/pillars/interaction/packages/interaction/auditor.ts.html)",
    )
    .trimEnd();

  writeText(
    path.join(outDocs, "auditor.md"),
    yamlFrontmatter({
      title: "Playwright Auditor & 10 Rules",
      navigationTitle: "Auditor & 10 Rules",
      permalink: "/interaction/auditor/index.html",
      layout: "reader",
      section: "interaction",
    }) +
      auditorBody +
      "\n",
  );

  // 5. Verification Ledger.
  const verificationBody = loadInteractionDoc(
    interactionRoot,
    "LAYER-2-EVIDENCE.md",
  ).trimEnd();
  writeText(
    path.join(outDocs, "verification.md"),
    yamlFrontmatter({
      title: "Verification Ledger",
      navigationTitle: "Verification Ledger",
      permalink: "/interaction/verification/index.html",
      layout: "reader",
      section: "interaction",
    }) +
      verificationBody +
      "\n",
  );

  // 6. Layer 2 Physical-Device Protocol (with Rig callout banner).
  const protocolRaw = loadInteractionDoc(
    interactionRoot,
    "LAYER-2-PROTOCOL.md",
  );
  const rigBanner = [
    "> [!NOTE]",
    "> **Launch the standalone 7-Station Rig:** [Open the isolated Layer 2 Qualification Rig](/interaction/rig/index.html) directly in this browser (zero Typebook shell or reactive color stylesheet, so assistive technology and close-request tests stay unconfounded). On hosted previews, **Copy Markdown** is live; for direct host write-back (`POST /api/report`), run `pnpm layer2:serve` locally inside `axiomatic-interaction`.",
  ].join("\n");
  const firstRule = protocolRaw.indexOf("\n---\n");
  const protocolBody =
    firstRule === -1
      ? `${protocolRaw.trimEnd()}\n\n${rigBanner}\n`
      : `${protocolRaw.slice(0, firstRule)}\n\n${rigBanner}${protocolRaw.slice(firstRule).trimEnd()}\n`;

  writeText(
    path.join(outDocs, "layer2-protocol.md"),
    yamlFrontmatter({
      title: "Layer 2 Physical-Device Protocol",
      navigationTitle: "Layer 2 Protocol",
      permalink: "/interaction/layer2-protocol/index.html",
      layout: "reader",
      section: "interaction",
    }) + protocolBody,
  );

  // 7. 6-Projection Modality Study (with WCAG 2.5.8 citation link spacing).
  const modalityRaw = loadInteractionDoc(interactionRoot, "MODALITY-STUDY.md");
  const tableTargetCss = [
    "<style>",
    ".prose p a, .prose li a, .prose blockquote a, .prose table td a {",
    "  display: inline-block;",
    "  min-block-size: 24px;",
    "  padding-block: 3px;",
    "  line-height: 1.35;",
    "  margin-block: 2px;",
    "}",
    "</style>",
  ].join("\n");

  writeText(
    path.join(outDocs, "modality-study.md"),
    yamlFrontmatter({
      title: "6-Projection Modality Study",
      navigationTitle: "Modality Study",
      permalink: "/interaction/modality-study/index.html",
      layout: "reader",
      section: "interaction",
    }) + `${modalityRaw.trimEnd()}\n\n${tableTargetCss}\n`,
  );

  // 8. Epistemically isolated 7-Station Rig (/interaction/rig/):
  // ZERO Typebook shell, ZERO reader.js, ZERO reader.css, ZERO Axiomatic Color CSS/JS.
  const rigOut = path.join(outPassthrough, "rig");
  fs.mkdirSync(rigOut, { recursive: true });
  const rigHtml = readText(
    path.join(interactionRoot, "layer2/index.html"),
  ).replace(
    /<a\s+class="rig-back-link"\s+href="[^"]*"[^>]*>[\s\S]*?<\/a\s*>/,
    '<a class="rig-back-link" href="../index.html">&larr; Back to Axiomatic Interaction</a>',
  );
  writeText(path.join(rigOut, "index.html"), rigHtml);
  fs.copyFileSync(
    path.join(interactionRoot, "layer2/styles.css"),
    path.join(rigOut, "styles.css"),
  );
  await esbuild({
    entryPoints: [path.join(interactionRoot, "layer2/src/rig.ts")],
    bundle: true,
    format: "iife",
    target: "es2024",
    outfile: path.join(rigOut, "rig.js"),
    logLevel: "warning",
  });
}

function rewriteColorDocLinks(markdown: string, isRefSubdir: boolean): string {
  const prefix = isRefSubdir ? "../" : "";
  return (
    markdown
      // Rewrite root-relative VitePress Color links to unified /color/... routes
      .replace(/\]\(\/why(#[^)]+)?\)/g, "](/why/index.html#color-proof)")
      .replace(/\]\(\/demo-app\.html\)/g, "](/color/demo/index.html)")
      .replace(/\]\(\/demo(#[^)]+)?\)/g, "](/color/demo/index.html$1)")
      .replace(
        /\]\(\/getting-started(#[^)]+)?\)/g,
        `](/color/getting-started.html$1)`,
      )
      .replace(
        /\]\(\/(surfaces|text|borders|atmosphere|composition|preferences|architecture)(#[^)]+)?\)/g,
        "](/color/$1.html$2)",
      )
      .replace(
        /\]\(\/reference\/(accessibility|apca|grid|cli)(#[^)]+)?\)/g,
        "](/color/reference/$1.html$2)",
      )
      .replace(/\]\(\/\)/g, "](/color/index.html)")
      // Normalize relative reference links
      .replace(
        /\]\(\.\/(surfaces|text|borders|atmosphere|composition|preferences|architecture|getting-started)\.md(#[^)]+)?\)/g,
        `](${prefix}$1.md$2)`,
      )
      // Remove VitePress-only script setup blocks if any exist
      .replace(/<script\s+setup[\s\S]*?<\/script>\n?/g, "")
  );
}

async function stageColorPillar(
  root: string,
  assembled: string,
): Promise<void> {
  const colorRoot = path.join(root, "pillars/color");
  const outDocs = path.join(assembled, "color");
  fs.mkdirSync(outDocs, { recursive: true });

  const highlighter = await createHighlighter({
    themes: ["github-light", "github-dark"],
    langs: ["html"],
  });
  const highlightHtml = (code: string) =>
    highlighter.codeToHtml(code, {
      lang: "html",
      themes: { light: "github-light", dark: "github-dark" },
    });

  const interactiveTagRe =
    /<axm-(surface-tile|surface-map|taper-curve|preferences-preview|validity-grid|palette-grid)\b/;

  const pages: ReadonlyArray<{
    readonly src: string;
    readonly out: string;
    readonly title: string;
    readonly navTitle: string;
    readonly permalink: string;
    readonly isRef?: boolean;
  }> = [
    {
      src: "getting-started.md",
      out: "getting-started.md",
      title: "Getting Started — Axiomatic Color",
      navTitle: "Getting Started",
      permalink: "/color/getting-started.html",
    },
    {
      src: "surfaces.md",
      out: "surfaces.md",
      title: "Surfaces — Axiomatic Color",
      navTitle: "Surfaces",
      permalink: "/color/surfaces.html",
    },
    {
      src: "text.md",
      out: "text.md",
      title: "Text — Axiomatic Color",
      navTitle: "Text",
      permalink: "/color/text.html",
    },
    {
      src: "borders.md",
      out: "borders.md",
      title: "Borders — Axiomatic Color",
      navTitle: "Borders",
      permalink: "/color/borders.html",
    },
    {
      src: "atmosphere.md",
      out: "atmosphere.md",
      title: "Atmosphere — Axiomatic Color",
      navTitle: "Atmosphere",
      permalink: "/color/atmosphere.html",
    },
    {
      src: "composition.md",
      out: "composition.md",
      title: "Composition — Axiomatic Color",
      navTitle: "Composition",
      permalink: "/color/composition.html",
    },
    {
      src: "preferences.md",
      out: "preferences.md",
      title: "Preferences — Axiomatic Color",
      navTitle: "Preferences",
      permalink: "/color/preferences.html",
    },
    {
      src: "architecture.md",
      out: "architecture.md",
      title: "Architecture — Axiomatic Color",
      navTitle: "Architecture",
      permalink: "/color/architecture.html",
    },
    {
      src: "demo.md",
      out: "demo.md",
      title: "Interactive Demo — Axiomatic Color",
      navTitle: "Interactive Demo",
      permalink: "/color/demo/index.html",
    },
    {
      src: "reference/accessibility.md",
      out: "reference/accessibility.md",
      title: "Accessibility — Axiomatic Color",
      navTitle: "Accessibility",
      permalink: "/color/reference/accessibility.html",
      isRef: true,
    },
    {
      src: "reference/apca.md",
      out: "reference/apca.md",
      title: "APCA Contrast — Axiomatic Color",
      navTitle: "APCA Contrast",
      permalink: "/color/reference/apca.html",
      isRef: true,
    },
    {
      src: "reference/grid.md",
      out: "reference/grid.md",
      title: "Surface × Token Matrix — Axiomatic Color",
      navTitle: "Surface × Token Matrix",
      permalink: "/color/reference/grid.html",
      isRef: true,
    },
    {
      src: "reference/cli.md",
      out: "reference/cli.md",
      title: "CLI Reference — Axiomatic Color",
      navTitle: "CLI Reference",
      permalink: "/color/reference/cli.html",
      isRef: true,
    },
  ];

  // 1. Color Overview (/color/index.html)
  const rawIndex = readText(path.join(colorRoot, "docs/index.md"));
  const compiledIndex = compileColorDocPage(
    rewriteColorDocLinks(rawIndex, false),
    { apcaReferenceHref: "/color/reference/apca.html", highlightHtml },
  );
  const indexHasInteractive = interactiveTagRe.test(compiledIndex);
  writeText(
    path.join(outDocs, "index.md"),
    yamlFrontmatter({
      title: "Axiomatic Color",
      navigationTitle: "Overview",
      permalink: "/color/index.html",
      layout: "reader",
      section: "color",
      category: "Color",
      environmentControl: "assets/env-control.js",
      stylesheets: ["assets/color.css", "assets/color-docs.css"],
      ...(indexHasInteractive
        ? { scripts: ["assets/color-instruments.js"] }
        : {}),
      children: {
        "Getting Started": "getting-started.md",
        Surfaces: "surfaces.md",
        Text: "text.md",
        Borders: "borders.md",
        Atmosphere: "atmosphere.md",
        Composition: "composition.md",
        Preferences: "preferences.md",
        "Surface × Token Matrix": "reference/grid.md",
        "APCA Contrast": "reference/apca.md",
        Accessibility: "reference/accessibility.md",
        "CLI Reference": "reference/cli.md",
        Architecture: "architecture.md",
        "Interactive Demo": "demo.md",
      },
    }) +
      compiledIndex.trimEnd() +
      "\n",
  );

  // 2. 13 Color sub-pages (14 total with Overview)
  for (const page of pages) {
    let raw = readText(path.join(colorRoot, "docs", page.src));
    if (page.src === "demo.md") {
      // Replace the legacy VitePress `/demo-app.html` iframe with live Light-DOM Lit instruments.
      raw = [
        "# Interactive Demo",
        "",
        "Explore the color system interactively. Use **Theme** in the header (or the inline controls below) to adjust hue, chroma, light/dark mode, High contrast, and Forced colors across every surface, text grade, and border tier.",
        "",
        "## Live Surface Composition",
        "",
        "<SurfaceTile />",
        "",
        "## Interactive Palette Contrast Explorer",
        "",
        "<PaletteGrid />",
        "",
        "## Surface × Token Contrast Matrix",
        "",
        "<ValidityGrid />",
        "",
        "## Generate a standalone demo locally",
        "",
        "Generate a standalone HTML demo file with `@design-axioms/color-cli`:",
        "",
        "```bash",
        "pnpm exec axiomatic demo",
        "open demo.html",
        "```",
        "",
      ].join("\n");
    }
    const compiled = compileColorDocPage(
      rewriteColorDocLinks(raw, Boolean(page.isRef)),
      {
        apcaReferenceHref: "/color/reference/apca.html",
        highlightHtml,
      },
    );
    const hasInteractive = interactiveTagRe.test(compiled);
    writeText(
      path.join(outDocs, page.out),
      yamlFrontmatter({
        title: page.title,
        navigationTitle: page.navTitle,
        permalink: page.permalink,
        layout: "reader",
        section: "color",
        environmentControl: "assets/env-control.js",
        stylesheets: ["assets/color.css", "assets/color-docs.css"],
        ...(hasInteractive ? { scripts: ["assets/color-instruments.js"] } : {}),
      }) +
        compiled.trimEnd() +
        "\n",
    );
  }

  highlighter.dispose();
}

export async function assemblePillars(root: string): Promise<void> {
  assertSubmodulesPresent(root);
  const assembled = path.join(root, ".assembled");
  // Clean staged markdown & passthrough outputs while preserving `.assembled/assets` written by build.ts.
  for (const sub of [
    "pages",
    "color",
    "layout",
    "interaction",
    "passthrough",
  ]) {
    fs.rmSync(path.join(assembled, sub), { recursive: true, force: true });
  }
  stageEditorialPages(root, assembled);
  await stageColorPillar(root, assembled);
  stageLayoutPillar(root, assembled);
  await stageInteractionPillar(root, assembled);
}

if (import.meta.main) {
  const root = path.resolve(import.meta.dirname, "..");
  await assemblePillars(root);
  console.log("Assembled editorial pages and pillar docs into .assembled/.");
}
