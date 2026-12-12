import fs from "node:fs";
import path from "node:path";
import { build as esbuild } from "esbuild";
import { readText, submoduleShortSha, writeText, yamlFrontmatter } from "./io.ts";

const INTERACTION_REPO =
  "https://github.com/design-axioms/axiomatic-interaction";
const INTERACTION_FALLBACK_PIN = "2e0f130";

function loadInteractionDoc(
  interactionRoot: string,
  filename: string,
  interactionPin: string,
): string {
  const raw = readText(path.join(interactionRoot, "docs", filename));
  return raw
    .replace(/\]\(\.\/PATTERNS\.md(#[^)]+)?\)/g, "](patterns.md$1)")
    .replace(/\]\(\.\/LAYER-2-PROTOCOL\.md(#[^)]+)?\)/g, "](layer2-protocol.md$1)")
    .replace(/\]\(\.\/LAYER-2-EVIDENCE\.md(#[^)]+)?\)/g, "](verification.md$1)")
    .replace(/\]\(\.\/MODALITY-STUDY\.md(#[^)]+)?\)/g, "](modality-study.md$1)")
    .replace(/\]\(\.\.\/layer2\/index\.html\)/g, "](/interaction/rig/index.html)")
    .replace(
      /\]\(\.\.\/packages\/interaction\/auditor\.ts\)/g,
      "](/files/pillars/interaction/packages/interaction/auditor.ts.html)",
    )
    .replace(
      /\]\(\.\.\/scripts\/layer2-ci\/\)/g,
      `](${INTERACTION_REPO}/tree/${interactionPin}/scripts/layer2-ci)`,
    )
    .replace(
      /\]\(\.\.\/(packages|\.github|scripts|bin)\/([^)#]+)(#[^)]+)?\)/g,
      `](${INTERACTION_REPO}/blob/${interactionPin}/$1/$2$3)`,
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

export async function stageInteractionPillar(
  root: string,
  assembled: string,
): Promise<void> {
  const interactionRoot = path.join(root, "pillars/interaction");
  const interactionPin = submoduleShortSha(
    interactionRoot,
    INTERACTION_FALLBACK_PIN,
  );
  const outDocs = path.join(assembled, "interaction");
  const outPassthrough = path.join(assembled, "passthrough/interaction");

  const mediaOut = path.join(outPassthrough, "media/interaction-proofs.js");
  fs.mkdirSync(path.dirname(mediaOut), { recursive: true });
  fs.copyFileSync(
    path.join(interactionRoot, "documentation/components/interaction-proofs.js"),
    mediaOut,
  );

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

  let patternsMd = loadInteractionDoc(
    interactionRoot,
    "PATTERNS.md",
    interactionPin,
  );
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

  const verificationBody = loadInteractionDoc(
    interactionRoot,
    "LAYER-2-EVIDENCE.md",
    interactionPin,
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

  const protocolRaw = loadInteractionDoc(
    interactionRoot,
    "LAYER-2-PROTOCOL.md",
    interactionPin,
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

  const modalityRaw = loadInteractionDoc(
    interactionRoot,
    "MODALITY-STUDY.md",
    interactionPin,
  );
  const tableTargetCss = [
    "<style>",
    "@layer axm.site.editorial {",
    "  .prose p a, .prose li a, .prose blockquote a, .prose table td a {",
    "    display: inline-block;",
    "    min-block-size: 24px;",
    "    padding-block: 3px;",
    "    line-height: 1.35;",
    "    margin-block: 2px;",
    "  }",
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

  // Epistemically isolated 7-Station Rig (/interaction/rig/):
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
