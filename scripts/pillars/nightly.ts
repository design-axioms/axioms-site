import fs from "node:fs";
import path from "node:path";
import { writeText, yamlFrontmatter } from "./io.ts";

type FeatureChannel = "off" | "nightly" | "alpha" | "beta" | "stable";

interface FeatureEntry {
  readonly channel: FeatureChannel;
  readonly title: string;
  readonly tracking: string;
  readonly activation: "explicit" | "default";
  readonly entries?: {
    readonly js?: string;
    readonly css?: string;
  };
  readonly docs?: string;
  readonly introduced?: string;
  readonly since?: string;
}

interface FeatureManifest {
  readonly schemaVersion: 2;
  readonly package: string;
  readonly features: Record<string, FeatureEntry>;
}

function discoverManifestPaths(root: string): string[] {
  const candidates = [
    path.join(root, "pillars/color/features.json"),
    path.join(root, "pillars/layout/features.json"),
    path.join(root, "pillars/interaction/features.json"),
    path.join(root, "pillars/devtools/packages/devtools/features.json"),
    path.join(root, "node_modules/@design-axioms/devtools/features.json"),
  ];
  return candidates.filter((p) => fs.existsSync(p));
}

function loadManifests(root: string): FeatureManifest[] {
  // Ordered highest-to-lowest precedence: pinned submodule manifests win over
  // installed package copies.
  const byPackage = new Map<string, FeatureManifest>();
  for (const p of discoverManifestPaths(root)) {
    const raw = JSON.parse(fs.readFileSync(p, "utf8")) as
      | FeatureManifest
      | FeatureManifest[];
    const entries = Array.isArray(raw) ? raw : [raw];
    for (const manifest of entries) {
      if (manifest && manifest.schemaVersion === 2 && manifest.features) {
        if (!byPackage.has(manifest.package)) {
          byPackage.set(manifest.package, manifest);
        }
      }
    }
  }
  return Array.from(byPackage.values());
}

/**
 * Stages `axioms.design/nightly/` by aggregating per-package `features.json`
 * manifests (directly from pinned pillar submodules or installed packages)
 * into a calm, searchable Nightly Features Catalog (RFC 0003).
 */
export function stageNightlyCatalog(root: string, assembled: string): void {
  const pagesDir = path.join(assembled, "pages");
  fs.mkdirSync(pagesDir, { recursive: true });

  const manifests = loadManifests(root);
  const cards: string[] = [];
  let totalNightly = 0;

  for (const manifest of manifests) {
    for (const [flag, entry] of Object.entries(manifest.features)) {
      if (entry.channel !== "nightly") continue;
      totalNightly++;
      const optIn = entry.entries?.js
        ? `${manifest.package}/${entry.entries.js.replace(/^\.\//, "")}`
        : entry.activation;
      cards.push(
        [
          `<article class="surface-card border-decorative" style="padding: 1rem 1.15rem; border: 1px solid var(--axm-border-decorative); border-radius: 0.5rem; margin-block: 0.75rem;">`,
          `  <div style="display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0.35rem 0.75rem; margin-block-end: 0.35rem;">`,
          `    <code style="font-weight: 600; overflow-wrap: anywhere;">${flag}</code>`,
          `    <span class="text-subtle" style="font-size: 0.8125rem;">${manifest.package} · ${entry.channel}</span>`,
          `  </div>`,
          `  <p style="margin: 0 0 0.5rem;">${entry.title}</p>`,
          `  <div class="text-subtle" style="display: flex; flex-wrap: wrap; gap: 0.35rem 1rem; font-size: 0.8125rem; overflow-wrap: anywhere;">`,
          `    <span>Activation: <code>${optIn}</code></span>`,
          `    <a href="${entry.tracking}">Tracking issue</a>`,
          `  </div>`,
          `</article>`,
        ].join("\n"),
      );
    }
  }

  const body = [
    "# Nightly Experiments",
    "",
    "Capabilities listed here are **physically absent from `alpha`, `beta`, and `stable` builds** and default documentation. They ship only on the `nightly` npm dist-tag (`X.Y.Z-nightly.YYYYMMDD.N`) behind explicit opt-in activation, following [RFC 0003](https://github.com/design-axioms/axioms-site/blob/main/docs/rfcs/0003-feature-flags-and-devtools.md).",
    "",
    `## Active Nightly Flags (${totalNightly})`,
    "",
    ...(cards.length > 0
      ? cards
      : ["No nightly-only flags are currently registered."]),
    "",
    "## How Channels Work",
    "",
    "Every code-backed feature flag sits on one ordered channel ladder: `off` < `nightly` < `alpha` < `beta` < `stable` (with a planned `lts` soak channel above `stable` before removing a graduated flag from source). Building for channel `C` compiles in every flag at `channel >= C` and dead-code-strips every flag below `C`:",
    "",
    "- **Nightly (`@design-axioms/*@nightly`):** Includes `nightly`, `alpha`, `beta`, and `stable` flags. Installing a nightly build never activates an explicit experiment until you import or opt into it.",
    "- **Alpha (`@design-axioms/*@alpha`):** Includes `alpha`, `beta`, and `stable` flags. Nightly modules and CSS selectors are stripped at build time.",
    "- **Beta & Stable (`@design-axioms/*@beta` / `@latest`):** Include only flags that have advanced to `beta` / `stable`; lower-channel flags are physically absent.",
    "- **Graduation:** Each flag keeps its canonical `AXM_<DOMAIN>_<CAPABILITY>` name as it climbs the ladder and requires real-app evidence before advancing.",
    "",
  ].join("\n");

  const md = [
    yamlFrontmatter({
      title: "Nightly Experiments",
      navigationTitle: "Nightly",
      permalink: "/nightly/index.html",
      description:
        "Cross-organization catalog of nightly-only experimental Axiomatic capabilities and their canonical feature flags.",
      canonical: "https://axioms.design/nightly/",
      layout: "editorial",
      section: "api",
      category: "API",
      stylesheets: ["assets/site.css"],
    }),
    body,
  ].join("\n");

  writeText(path.join(pagesDir, "nightly.md"), md);
}
