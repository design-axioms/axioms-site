import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { readText, submoduleShortSha, writeText, yamlFrontmatter } from "./io.ts";

const LAYOUT_REPO = "https://github.com/design-axioms/axiomatic-layout";
const LAYOUT_FALLBACK_PIN = "e4089ae";

function rewriteLayoutChapter(
  raw: string,
  layoutPin: string,
): {
  readonly markdown: string;
  readonly usesExamplesScript: boolean;
} {
  const usesExamplesScript = raw.includes("layout-examples.js");
  const markdown = raw
    .replace(
      /\n?<script\s+type="module"\s+src="\/_media\/documentation\/components\/layout-examples\.js"><\/script>/g,
      "",
    )
    .replace(
      /\n?<link\s+rel="modulepreload"\s+href="\/_media\/experiments\/01-reading-path\/composition\.js">/g,
      "",
    )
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
      `](${LAYOUT_REPO}/blob/${layoutPin}/experiments/01-reading-path/composition.js)`,
    )
    .replace(
      /\]\(\/studies\/showcase\/(#[^)]+)?\)/g,
      "](/layout/studies/showcase/index.html$1)",
    )
    .replace(
      /\]\(\/studies\/sizing\/(#[^)]+)?\)/g,
      "](/layout/studies/sizing/index.html$1)",
    )
    .replace(/\]\(\/modules\/index\.html\)/g, "](/modules/layout.html)")
    .replace(/\]\(\/modules\/more\.html\)/g, "](/modules/layout/more.html)")
    .replace(/\]\(\/modules\/inline\.html\)/g, "](/modules/layout/inline.html)")
    .replace(
      /\]\(\.\.\/README\.md(#[^)]+)?\)/g,
      `](${LAYOUT_REPO}/blob/${layoutPin}/documentation/README.md$1)`,
    )
    .replace(
      /\]\(\.\.\/\.\.\/packages\/layout\/README\.md\)/g,
      `](${LAYOUT_REPO}/blob/${layoutPin}/packages/layout/README.md)`,
    );

  return { markdown: markdown.trimEnd() + "\n", usesExamplesScript };
}

function rewriteLayoutResearch(raw: string, layoutPin: string): string {
  return (
    raw
      .replace(
        /\]\((?:\.\/)?CSS-FIRST-AXIOMS\.md(#[^)]+)?\)/g,
        "](css-first-axioms.md$1)",
      )
      .replace(
        /\]\((?:\.\/)?CSS-FIRST-RUNTIME\.md(#[^)]+)?\)/g,
        "](css-first-runtime.md$1)",
      )
      .replace(
        /\]\((?:\.\/)?SIZING-AND-COMPOSITION\.md(#[^)]+)?\)/g,
        "](sizing-and-composition.md$1)",
      )
      .replace(
        /\]\((?:\.\/)?SPACING-ALGEBRA\.md(#[^)]+)?\)/g,
        "](spacing-algebra.md$1)",
      )
      .replace(
        /\]\((?:\.\/)?DENSE-INTERACTIVE-CHROME\.md(#[^)]+)?\)/g,
        "](dense-interactive-chrome.md$1)",
      )
      .replace(
        /\]\(\.\.\/(packages|documentation|experiments|tests|scripts)\/([^)#]+)(#[^)]+)?\)/g,
        `](${LAYOUT_REPO}/blob/${layoutPin}/$1/$2$3)`,
      )
      .trimEnd() + "\n"
  );
}

export function stageLayoutPillar(root: string, assembled: string): void {
  const layoutRoot = path.join(root, "pillars/layout");
  const layoutPin = submoduleShortSha(layoutRoot, LAYOUT_FALLBACK_PIN);
  const outDocs = path.join(assembled, "layout");
  const outPassthrough = path.join(assembled, "passthrough/layout");

  const mediaOut = path.join(outPassthrough, "media/layout-examples.js");
  fs.mkdirSync(path.dirname(mediaOut), { recursive: true });
  fs.copyFileSync(
    path.join(layoutRoot, "documentation/components/layout-examples.js"),
    mediaOut,
  );

  const overviewRaw = readText(path.join(layoutRoot, "documentation/index.md"))
    .replace(/\]\(onboarding\/([^)]+)\)/g, "](getting-started/$1)")
    .replace(
      /\]\(\/_media\/documentation\/playground\/index\.html\)/g,
      "](/layout/playground/index.html)",
    )
    .replace(/\]\(\/studies\/showcase\/\)/g, "](/layout/studies/showcase/index.html)")
    .replace(/\]\(\/studies\/sizing\/\)/g, "](/layout/studies/sizing/index.html)")
    .trimEnd();

  const researchAndApiSection = [
    "",
    "## Research essays & API",
    "",
    "- [CSS-First Axioms](research/css-first-axioms.md) — implementation baseline and CSS-first ownership boundaries.",
    "- [CSS-First Runtime](research/css-first-runtime.md) — minimal coordination architecture for `Switcher`, `Grid`, `PairList`, `Shell`, and `More`.",
    "- [Sizing & Composition](research/sizing-and-composition.md) — equal tracks, readable text ceilings, and disclosure studies.",
    "- [Spacing Algebra](research/spacing-algebra.md) — pure-CSS attachment progression, framing rules, and enclosure balance.",
    "- [Dense Interactive Chrome](research/dense-interactive-chrome.md) — optical air ratio boundary, 6-primitive distillation, and 2-edge full-bleed tree recipes.",
    "- [Bring your own content](/layout/byoc/index.html) — standalone experiment applying `@design-axioms/layout` to application-owned HTML.",
    "- [Layout TypeScript API](/api/index.html) — exported types and functions for `@design-axioms/layout`, `/more`, and `/inline`.",
    "",
  ].join("\n");

  writeText(
    path.join(outDocs, "index.md"),
    yamlFrontmatter({
      title: "Axiomatic Layout",
      navigationTitle: "Overview",
      permalink: "/layout/index.html",
      layout: "reader",
      section: "layout",
      category: "Layout",
      children: {
        "Compose a hierarchy": "getting-started/index.md",
        "Keep relationships through change": "getting-started/changing-space.md",
        "Try a real composition": "getting-started/investigation.md",
        "Action bars with Switcher": "getting-started/native-actions.md",
        "Nested groups, allocation, and PairList":
          "getting-started/nested-groups.md",
        "Shells, overflow, and inline breaking":
          "getting-started/shells-and-overflow.md",
        "CSS-First Axioms": "research/css-first-axioms.md",
        "CSS-First Runtime": "research/css-first-runtime.md",
        "Sizing & Composition": "research/sizing-and-composition.md",
        "Spacing Algebra": "research/spacing-algebra.md",
        "Dense Interactive Chrome": "research/dense-interactive-chrome.md",
      },
    }) +
      overviewRaw +
      "\n" +
      researchAndApiSection,
  );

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
    const { markdown, usesExamplesScript } = rewriteLayoutChapter(
      source,
      layoutPin,
    );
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

  const essays: ReadonlyArray<readonly [string, string, string]> = [
    ["CSS-FIRST-AXIOMS.md", "css-first-axioms", "CSS-First Axioms"],
    ["CSS-FIRST-RUNTIME.md", "css-first-runtime", "CSS-First Runtime"],
    [
      "SIZING-AND-COMPOSITION.md",
      "sizing-and-composition",
      "Sizing & Composition",
    ],
    ["SPACING-ALGEBRA.md", "spacing-algebra", "Spacing Algebra"],
    [
      "DENSE-INTERACTIVE-CHROME.md",
      "dense-interactive-chrome",
      "Dense Interactive Chrome",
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
      fm + rewriteLayoutResearch(source, layoutPin),
    );
  }

  // Standalone Lab: Playground (/layout/playground/)
  const playgroundOut = path.join(outPassthrough, "playground");
  fs.cpSync(path.join(layoutRoot, "documentation/playground"), playgroundOut, {
    recursive: true,
  });
  const playgroundHtmlPath = path.join(playgroundOut, "index.html");
  writeText(
    playgroundHtmlPath,
    readText(playgroundHtmlPath)
      .replaceAll("../../../_reader/fonts/", "../../_reader/fonts/")
      .replace('href="../../../index.html"', 'href="../index.html"')
      .replace(
        'src="../components/layout-examples.js"',
        'src="../media/layout-examples.js"',
      ),
  );

  // Standalone Lab: Bring Your Own Content (/layout/byoc/)
  const byocOut = path.join(outPassthrough, "byoc");
  fs.cpSync(
    path.join(layoutRoot, "documentation/bring-your-own-content"),
    byocOut,
    { recursive: true },
  );
  const byocHtmlPath = path.join(byocOut, "index.html");
  writeText(
    byocHtmlPath,
    readText(byocHtmlPath).replace('href="../../../index.html"', 'href="../index.html"'),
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

  // Standalone Study: Reading Path (/layout/studies/reading-path/)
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
        `href="${LAYOUT_REPO}/blob/${layoutPin}/experiments/01-reading-path/README.md"`,
      ),
  );

  // Standalone Study: Sizing (/layout/studies/sizing/) — keeps .comparison monospace ch stage sealed.
  const sizingOut = path.join(outPassthrough, "studies/sizing/index.html");
  execFileSync(
    process.execPath,
    [
      path.join(layoutRoot, "experiments/08-allocation-disclosure/build.ts"),
      sizingOut,
    ],
    { cwd: root, stdio: "inherit" },
  );

  // Standalone Study: Architecture Showcase (/layout/studies/showcase/)
  const showcaseOut = path.join(outPassthrough, "studies/showcase/index.html");
  execFileSync(
    process.execPath,
    [
      path.join(layoutRoot, "experiments/09-architecture-showcase/build.ts"),
      showcaseOut,
    ],
    { cwd: root, stdio: "inherit" },
  );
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
