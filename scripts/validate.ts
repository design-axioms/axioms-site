/**
 * Checks the built site and the repository around it.
 *
 *   node scripts/build.ts && node scripts/validate.ts
 *
 * Each check guards something a passing build would not show:
 *
 * - every dependency resolves from the registry or stays inside this
 *   repository, so a clean checkout builds;
 * - the redirect rules forward the earlier Color site's paths and nothing
 *   this site serves;
 * - all unified routes (editorial pages, Layout docs + labs, Interaction
 *   docs + isolated Rig, TypeScript API modules, and Files explorer) exist;
 * - editorial pages keep their canonical addresses, lazy Atmosphere wiring,
 *   and Color guide / archive links;
 * - every local link resolves (and fragments, ARIA references, and color
 *   classes resolve on all site-rendered pages);
 * - the Layer 2 physical-device Rig remains epistemically isolated from
 *   Typebook chrome and Axiomatic Color stylesheets.
 */
import fs from "node:fs";
import path from "node:path";
import { forwarder, readRedirects, redirectProblems } from "./routes.ts";

const root = path.resolve(import.meta.dirname, "..");
const problems: string[] = [];

function read(relative: string): string {
  return fs.readFileSync(path.join(root, relative), "utf8");
}
function filesUnder(directory: string): string[] {
  return fs
    .readdirSync(directory, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.join(entry.parentPath, entry.name));
}
/** Every value of the named attributes in a document. */
function attributes(html: string, ...names: string[]): string[] {
  const pattern = new RegExp(`\\s(?:${names.join("|")})="([^"]*)"`, "g");
  return Array.from(html.matchAll(pattern), (match) => match[1]!);
}

// Local file/link dependencies stay inside the repository.
const manifest = JSON.parse(read("package.json")) as {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
};
for (const [name, version] of Object.entries({
  ...manifest.dependencies,
  ...manifest.devDependencies,
})) {
  const local = /^(?:file|link):(.*)$/.exec(version)?.[1];
  if (local === undefined) continue;
  const resolved = path.resolve(root, local);
  if (!resolved.startsWith(root + path.sep) || !fs.existsSync(resolved))
    problems.push(`${name} depends on ${local}, outside this repository`);
}

// Routing & Vercel Build Output API v3.
const config = JSON.parse(read("vercel.json")) as {
  buildCommand?: string;
  outputDirectory?: string;
};
const redirects = readRedirects(root);
problems.push(...redirectProblems(redirects));
const forward = forwarder(redirects);

if (config.buildCommand !== "pnpm build:vercel")
  problems.push(
    'vercel.json must run "pnpm build:vercel" for Build Output API v3',
  );
if (config.outputDirectory !== undefined)
  problems.push(
    "vercel.json must omit outputDirectory when emitting .vercel/output via typebook vercel-output",
  );

const output = path.join(root, "dist");
if (!fs.existsSync(path.join(output, "index.html")))
  problems.push("dist/index.html is missing. Run the build first");
else {
  const built = filesUnder(output);
  const served = (file: string) =>
    `/${path.relative(output, file).split(path.sep).join("/")}`;

  for (const file of built) {
    const forwarded = forward(served(file));
    if (forwarded)
      problems.push(
        `${served(file)} would be forwarded to ${forwarded.location}`,
      );
    // A bundle that names this checkout would not build anywhere else.
    if (fs.readFileSync(file).includes(root))
      problems.push(`${served(file)} contains this checkout's absolute path`);
  }

  // Required unified routes.
  const requiredRoutes = [
    "dist/index.html",
    "dist/manifesto/index.html",
    "dist/why/index.html",
    "dist/architecture/index.html",
    "dist/elements/index.html",
    "dist/elements/specimen/index.html",
    "dist/elements/specimen/no-script.html",
    "dist/api/index.html",
    "dist/nightly/index.html",
    "dist/files/index.html",
    "dist/color/index.html",
    "dist/color/getting-started.html",
    "dist/color/surfaces.html",
    "dist/color/text.html",
    "dist/color/borders.html",
    "dist/color/atmosphere.html",
    "dist/color/composition.html",
    "dist/color/preferences.html",
    "dist/color/architecture.html",
    "dist/color/demo/index.html",
    "dist/color/reference/accessibility.html",
    "dist/color/reference/apca.html",
    "dist/color/reference/grid.html",
    "dist/color/reference/cli.html",
    "dist/layout/index.html",
    "dist/layout/getting-started/index.html",
    "dist/layout/getting-started/changing-space.html",
    "dist/layout/getting-started/investigation.html",
    "dist/layout/getting-started/native-actions.html",
    "dist/layout/getting-started/nested-groups.html",
    "dist/layout/getting-started/shells-and-overflow.html",
    "dist/layout/research/css-first-axioms.html",
    "dist/layout/research/css-first-runtime.html",
    "dist/layout/research/sizing-and-composition.html",
    "dist/layout/research/spacing-algebra.html",
    "dist/layout/research/dense-interactive-chrome.html",
    "dist/layout/playground/index.html",
    "dist/layout/byoc/index.html",
    "dist/layout/studies/reading-path/index.html",
    "dist/layout/studies/sizing/index.html",
    "dist/layout/studies/showcase/index.html",
    "dist/interaction/index.html",
    "dist/interaction/patterns/index.html",
    "dist/interaction/auditor/index.html",
    "dist/interaction/verification/index.html",
    "dist/interaction/layer2-protocol/index.html",
    "dist/interaction/modality-study/index.html",
    "dist/interaction/rig/index.html",
    "dist/modules/color.html",
    "dist/modules/color/browser.html",
    "dist/modules/color/ui.html",
    "dist/modules/layout.html",
    "dist/modules/layout/more.html",
    "dist/modules/layout/inline.html",
    "dist/modules/layout/scroll.html",
    "dist/modules/interaction.html",
    "dist/modules/interaction/playwright.html",
    "dist/modules/interaction/auditor.html",
    "dist/modules/devtools.html",
    "dist/modules/devtools/playwright.html",
    "dist/modules/devtools/overlay.html",
    "dist/modules/features.html",
    "dist/assets/home.js",
    "dist/assets/why.js",
    "dist/assets/architecture.js",
    "dist/assets/elements.js",
    "dist/assets/elements-specimen.js",
    "dist/assets/elements-specimen.css",
    "dist/assets/env-control.js",
    "dist/assets/color-instruments.js",
    "dist/assets/color.css",
    "dist/assets/color-docs.css",
    "dist/assets/site.css",
  ];
  for (const rel of requiredRoutes) {
    if (!fs.existsSync(path.join(root, rel)))
      problems.push(`Missing expected route/asset: ${rel}`);
  }

  // Cascade layering in site.css and reduced-motion baseline in brand.css.
  const siteCss = read("dist/assets/site.css");
  const brandCss = read("dist/assets/brand.css");
  for (const [label, pattern] of [
    ["@layer axm.site.editorial", /@layer\s+axm\.site\.editorial/],
    ["@layer axm.site.instruments", /@layer\s+axm\.site\.instruments/],
  ] as const) {
    if (!pattern.test(siteCss))
      problems.push(`dist/assets/site.css is missing ${label}`);
  }
  if (!/prefers-reduced-motion\s*:\s*reduce/.test(brandCss)) {
    problems.push(
      "dist/assets/brand.css is missing prefers-reduced-motion: reduce",
    );
  }

  const styles =
    read("dist/_reader/reader.css") +
    "\n" +
    read("dist/assets/color.css") +
    "\n" +
    siteCss;
  const colorClasses = new Set(
    Array.from(
      styles.matchAll(/\.((?:surface|hue|text|border)-[\w-]+)/g),
      (match) => match[1]!,
    ),
  );

  // Standalone submodule fixtures carry their own inline CSS and mock specimen
  // fragment links; Typebook's /files/ pages render source tokens inside HTML.
  const isStandaloneOrSource = (page: string) =>
    page.startsWith("/layout/studies/") ||
    page.startsWith("/layout/byoc/") ||
    page.startsWith("/layout/playground/") ||
    page.startsWith("/interaction/rig/") ||
    page.startsWith("/elements/specimen/") ||
    page.startsWith("/files/");

  for (const file of built.filter((file) => file.endsWith(".html"))) {
    const page = served(file);
    const html = fs.readFileSync(file, "utf8");
    const ids = new Set(attributes(html, "id"));
    const checkFragmentsAndClasses = !isStandaloneOrSource(page);
    // Upstream standalone-repo Markdown rendered verbatim inside /files/pillars/
    // carries links relative to each submodule's own standalone build root.
    const checkLocalHrefs = !(
      page.startsWith("/files/pillars/") && page.endsWith(".md.html")
    );

    if (checkLocalHrefs) {
      for (const target of attributes(html, "href", "src")) {
        if (/^(?:https?:|mailto:|data:)/.test(target)) continue;
        const [local = "", fragment] = target.split("#");
        if (local !== "") {
          const address = new URL(local, `https://axioms.design${page}`)
            .pathname;
          const resolved = path.join(
            output,
            address.endsWith("/") ? `${address}index.html` : address,
          );
          if (forward(address))
            problems.push(`${page}: ${target} would be forwarded elsewhere`);
          else if (!fs.existsSync(resolved))
            problems.push(`${page}: ${target} is not in the build`);
        } else if (checkFragmentsAndClasses && fragment && !ids.has(fragment))
          problems.push(`${page}: no element has id "${fragment}"`);
      }
    }

    if (checkFragmentsAndClasses) {
      for (const reference of attributes(
        html,
        "for",
        "aria-labelledby",
        "aria-describedby",
        "aria-controls",
      ).flatMap((value) => value.split(/\s+/)))
        if (reference && !ids.has(reference))
          problems.push(`${page}: no element has id "${reference}"`);

      for (const name of attributes(html, "class").flatMap((value) =>
        value.split(/\s+/),
      ))
        if (
          /^(?:surface|hue|text|border)-/.test(name) &&
          !colorClasses.has(name)
        )
          problems.push(`${page}: The stylesheets have no .${name}`);
    }
  }

  // Editorial homepage checks.
  const home = read("dist/index.html");
  if (!home.trimStart().toLowerCase().startsWith("<!doctype html>"))
    problems.push("The home page must begin with <!doctype html>");
  for (const [what, text] of [
    ["its title", "<title>Axiomatic — Design from relationships</title>"],
    [
      "its canonical address",
      '<link rel="canonical" href="https://axioms.design/">',
    ],
    [
      "lazy Atmosphere hook",
      'data-environment-control="assets/env-control.js"',
    ],
    ["the Manifesto link", "manifesto/index.html"],
    ["the Layout guide", "layout/index.html"],
    ["the Layout playground", "layout/playground/index.html"],
    ["the Interaction guide", "interaction/index.html"],
    ["the Color guide", "color/index.html"],
    ["the Color archive", "https://www.axioms.design/"],
  ] as const)
    if (!home.includes(text))
      problems.push(`The home page lost ${what}: ${text}`);
  if (home.includes("specimen-dark-toggle"))
    problems.push(
      "The home page must not render deleted #specimen-dark-toggle",
    );

  // Manifesto checks: verbatim essay, 0 KB theme/home JS, zero em dashes in essay body.
  const manifesto = read("dist/manifesto/index.html");
  if (
    !manifesto.includes(
      '<link rel="canonical" href="https://axioms.design/manifesto/">',
    )
  )
    problems.push("dist/manifesto/index.html lost its canonical address");
  for (const forbidden of [
    "data-environment-control",
    "env-control.js",
    "home.js",
    "assets/color.css",
  ]) {
    if (manifesto.includes(forbidden))
      problems.push(`dist/manifesto/index.html must not include ${forbidden}`);
  }
  const manifestoMain = /<main\b[^>]*>([\s\S]*?)<\/main>/.exec(manifesto)?.[1];
  if (!manifestoMain) {
    problems.push("dist/manifesto/index.html is missing <main>");
  } else {
    if (!manifestoMain.includes("portable semantics"))
      problems.push(
        "dist/manifesto/index.html is missing expected manifesto prose",
      );
    if (manifestoMain.includes("—") || manifestoMain.includes("&mdash;"))
      problems.push(
        "dist/manifesto/index.html prose must contain zero em dashes",
      );
  }

  // Field Guide (/why/) checks: 3 balanced proofs, lazy Atmosphere, duplicates deleted.
  const why = read("dist/why/index.html");
  for (const [what, text] of [
    [
      "its canonical address",
      '<link rel="canonical" href="https://axioms.design/why/">',
    ],
    [
      "lazy Atmosphere hook",
      'data-environment-control="../assets/env-control.js"',
    ],
    ["the Interaction patterns bridge", "../interaction/patterns/index.html"],
    ["the Color archive", "https://www.axioms.design/"],
  ] as const) {
    if (!why.includes(text))
      problems.push(`dist/why/index.html lost ${what}: ${text}`);
  }
  for (const deleted of [
    "swatch-explorer",
    "dismiss-example",
    "explore-example",
    "reorder-example",
  ]) {
    if (why.includes(deleted))
      problems.push(
        `dist/why/index.html still contains removed section ${deleted}`,
      );
  }

  // Architecture & Seams checks: 0 KB color-solver JS, canonical links to Interaction pillar.
  const arch = read("dist/architecture/index.html");
  for (const [what, text] of [
    [
      "its canonical address",
      '<link rel="canonical" href="https://axioms.design/architecture/">',
    ],
    ["the Interaction patterns link", "../interaction/patterns/index.html"],
    ["the Interaction auditor link", "../interaction/auditor/index.html"],
    [
      "the Interaction verification link",
      "../interaction/verification/index.html",
    ],
    ["the Color archive", "https://www.axioms.design/"],
  ] as const) {
    if (!arch.includes(text))
      problems.push(`dist/architecture/index.html lost ${what}: ${text}`);
  }
  for (const forbidden of ["data-environment-control", "env-control.js"]) {
    if (arch.includes(forbidden))
      problems.push(
        `dist/architecture/index.html must not include ${forbidden}`,
      );
  }

  // Layer 2 Rig epistemic isolation checks.
  const rig = read("dist/interaction/rig/index.html");
  if (!rig.includes('href="../index.html"'))
    problems.push(
      "dist/interaction/rig/index.html must link back to ../index.html",
    );
  if (!rig.includes('id="stations-root"'))
    problems.push("dist/interaction/rig/index.html is missing #stations-root");
  if (!rig.includes('id="profile-select"'))
    problems.push("dist/interaction/rig/index.html is missing #profile-select");
  for (const forbidden of [
    "_reader/reader.js",
    "_reader/reader.css",
    "assets/color.css",
    "assets/site.css",
    "data-environment-control",
  ]) {
    if (rig.includes(forbidden))
      problems.push(
        `dist/interaction/rig/index.html violates epistemic isolation (${forbidden})`,
      );
  }
}

// Repository documents and their local links.
for (const document of [
  "README.md",
  "CONTRIBUTING.md",
  "docs/MANIFESTO.md",
  "docs/WEB-NATIVE-ARCHITECTURE.md",
]) {
  if (!fs.existsSync(path.join(root, document))) {
    problems.push(`${document} is missing`);
    continue;
  }
  for (const [, target = ""] of read(document).matchAll(
    /\[[^\]]+\]\(([^)]+)\)/g,
  )) {
    const local = target.trim().split("#")[0]!;
    if (local === "" || /^(?:https?:|mailto:)/.test(local)) continue;
    if (!fs.existsSync(path.resolve(root, path.dirname(document), local)))
      problems.push(`${document}: broken link ${target}`);
  }
}

for (const problem of problems) console.error(problem);
if (problems.length > 0) process.exit(1);
console.log("axioms-site validation passed.");
