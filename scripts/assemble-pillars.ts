/**
 * Orchestrates staging of unified editorial pages, Color docs, Layout docs + labs,
 * and Interaction docs + isolated Layer 2 Rig from pinned submodules into
 * `.assembled/` (gitignored).
 *
 * Never mutates `pillars/{color,layout,interaction,devtools}` and never commits
 * duplicated pillar content into `axioms-site`.
 */
import fs from "node:fs";
import path from "node:path";
import { stageColorPillar } from "./pillars/color.ts";
import { stageEditorialPages } from "./pillars/editorial.ts";
import { stageElementsSpecimen } from "./pillars/elements.ts";
import { stageInteractionPillar } from "./pillars/interaction.ts";
import { stageLayoutPillar } from "./pillars/layout.ts";
import { stageNightlyCatalog } from "./pillars/nightly.ts";

function assertSubmodulesPresent(root: string): void {
  const required = [
    "pillars/color/docs/index.md",
    "pillars/layout/documentation/index.md",
    "pillars/interaction/documentation/index.md",
    "pillars/devtools/packages/devtools/features.json",
  ];
  for (const rel of required) {
    if (!fs.existsSync(path.join(root, rel))) {
      throw new Error(
        `Pinned pillar submodule file missing (${rel}). Run \`git submodule update --init --recursive\` before building.`,
      );
    }
  }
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
  stageElementsSpecimen(root, assembled);
  stageNightlyCatalog(root, assembled);
  await stageColorPillar(root, assembled);
  stageLayoutPillar(root, assembled);
  await stageInteractionPillar(root, assembled);
}

if (import.meta.main) {
  const root = path.resolve(import.meta.dirname, "..");
  await assemblePillars(root);
  console.log("Assembled editorial pages and pillar docs into .assembled/.");
}
