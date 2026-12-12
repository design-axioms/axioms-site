import fs from "node:fs";
import path from "node:path";
import { compileColorDocPage } from "@design-axioms/color-ui/compile";
import { createHighlighter } from "shiki";
import { readText, writeText, yamlFrontmatter } from "./io.ts";

function rewriteColorDocLinks(markdown: string, isRefSubdir: boolean): string {
  const prefix = isRefSubdir ? "../" : "";
  return markdown
    .replace(/\]\(\/why(#[^)]+)?\)/g, "](/why/index.html#color-proof)")
    .replace(/\]\(\/demo-app\.html\)/g, "](/color/demo/index.html)")
    .replace(/\]\(\/demo(#[^)]+)?\)/g, "](/color/demo/index.html$1)")
    .replace(/\]\(\/getting-started(#[^)]+)?\)/g, "](/color/getting-started.html$1)")
    .replace(
      /\]\(\/(surfaces|text|borders|atmosphere|composition|preferences|architecture)(#[^)]+)?\)/g,
      "](/color/$1.html$2)",
    )
    .replace(
      /\]\(\/reference\/(accessibility|apca|grid|cli)(#[^)]+)?\)/g,
      "](/color/reference/$1.html$2)",
    )
    .replace(/\]\(\/\)/g, "](/color/index.html)")
    .replace(
      /\]\(\.\/(surfaces|text|borders|atmosphere|composition|preferences|architecture|getting-started)\.md(#[^)]+)?\)/g,
      `](${prefix}$1.md$2)`,
    )
    .replace(/<script\s+setup[\s\S]*?<\/script>\n?/g, "");
}

const INTERACTIVE_TAG_RE =
  /<axm-(surface-tile|surface-map|taper-curve|preferences-preview|validity-grid|palette-grid)\b/;

const COLOR_PAGES: ReadonlyArray<{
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

const DEMO_PAGE_SOURCE = [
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

export async function stageColorPillar(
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

  const rawIndex = readText(path.join(colorRoot, "docs/index.md"));
  const compiledIndex = compileColorDocPage(
    rewriteColorDocLinks(rawIndex, false),
    { apcaReferenceHref: "/color/reference/apca.html", highlightHtml },
  );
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
      ...(INTERACTIVE_TAG_RE.test(compiledIndex)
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

  for (const page of COLOR_PAGES) {
    const raw =
      page.src === "demo.md"
        ? DEMO_PAGE_SOURCE
        : readText(path.join(colorRoot, "docs", page.src));
    const compiled = compileColorDocPage(
      rewriteColorDocLinks(raw, Boolean(page.isRef)),
      { apcaReferenceHref: "/color/reference/apca.html", highlightHtml },
    );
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
        ...(INTERACTIVE_TAG_RE.test(compiled)
          ? { scripts: ["assets/color-instruments.js"] }
          : {}),
      }) +
        compiled.trimEnd() +
        "\n",
    );
  }

  highlighter.dispose();
}
