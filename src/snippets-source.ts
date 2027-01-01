export interface SnippetLineSpec {
  readonly text: string;
  readonly target?: string;
}

export interface SnippetSpec {
  readonly lang: "html" | "ts";
  readonly lines: ReadonlyArray<SnippetLineSpec>;
  readonly install?: string;
}

export const SNIPPETS: Record<string, SnippetSpec> = {
  "home-html": {
    lang: "html",
    lines: [
      {
        text: '<article class="surface-card text-high" aria-labelledby="case-title">',
        target: "card",
      },
      {
        text: '  <h2 id="case-title">Bound the request-log query</h2>',
        target: "card",
      },
      { text: "  <axiomatic-layout>", target: "outer" },
      {
        text: '    <nav aria-label="Investigation actions" data-axm="Switcher">',
        target: "outer",
      },
      {
        text: '      <a data-axm-atom class="action surface-action text-high border-interactive" href="#session">',
        target: "primary",
      },
      { text: "        Open investigation session", target: "primary" },
      { text: "      </a>", target: "primary" },
      { text: '      <div data-axm="Switcher">', target: "inner" },
      {
        text: '        <a data-axm-atom href="#runs">Other runs</a>',
        target: "secondary",
      },
      {
        text: '        <a data-axm-atom href="#alert">Alert in Vercel</a>',
        target: "secondary",
      },
      {
        text: '        <button data-axm-atom class="action surface-action text-strong border-interactive" aria-pressed="false">',
        target: "toggle",
      },
      { text: "          Follow investigation", target: "toggle" },
      { text: "        </button>", target: "toggle" },
      { text: "      </div>", target: "inner" },
      { text: "    </nav>", target: "outer" },
      { text: "  </axiomatic-layout>", target: "outer" },
      { text: "</article>", target: "card" },
    ],
    install:
      "Color and Layout: `pnpm add @design-axioms/color@beta @design-axioms/layout@beta`",
  },
  "home-interaction": {
    lang: "html",
    lines: [
      {
        text: "<!-- Modal task: native <dialog> owns top layer, Escape / Back / B, and focus return -->",
      },
      {
        text: '<button type="button" id="open-notes" aria-haspopup="dialog">Open investigation notes</button>',
      },
      { text: '<dialog id="notes-dialog" aria-labelledby="notes-title">' },
      { text: '  <form method="dialog">' },
      { text: '    <h3 id="notes-title">Investigation notes</h3>' },
      { text: '    <label for="notes">Your working note</label>' },
      { text: '    <textarea id="notes" rows="4" autofocus></textarea>' },
      { text: "    <button>Done</button>" },
      { text: "  </form>" },
      { text: "</dialog>" },
      { text: "" },
      {
        text: '<!-- Non-modal controls: popover="auto" + light-DOM range + native radios -->',
      },
      {
        text: '<button type="button" popovertarget="theme-menu">Theme</button>',
      },
      {
        text: '<div id="theme-menu" popover="auto">',
      },
      {
        text: '  <fieldset><legend class="sr-only">Theme</legend>...</fieldset>',
      },
      { text: '  <label for="site-brand-hue">Brand hue</label>' },
      {
        text: '  <input id="site-brand-hue" type="range" class="axm-color-slider" min="0" max="360" />',
      },
      { text: "</div>" },
    ],
    install:
      "Interaction patterns ship zero runtime JS into production bundles: write standard Baseline HTML directly.",
  },
  "home-audit": {
    lang: "ts",
    lines: [
      { text: 'import { expect, test } from "@playwright/test";' },
      { text: 'import AxeBuilder from "@axe-core/playwright";' },
      {
        text: 'import { auditUrl } from "@design-axioms/devtools/playwright";',
      },
      { text: "" },
      {
        text: 'test("passes axe-core and Axiomatic checks", async ({ page }) => {',
      },
      { text: '  await page.goto("/");' },
      {
        text: "  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);",
      },
      { text: "" },
      {
        text: '  const { reports, zoomDeltaFindings } = await auditUrl(page, "/");',
      },
      {
        text: "  const errors = [",
      },
      {
        text: "    ...zoomDeltaFindings,",
      },
      {
        text: "    ...reports.flatMap((r) => r.findings),",
      },
      {
        text: '  ].filter((f) => f.severity === "error");',
      },
      {
        text: "  expect(errors).toEqual([]);",
      },
      { text: "});" },
    ],
    install:
      "Install as a devDependency: `pnpm add -D @design-axioms/devtools`. Runs overflow, 200% zoom, layout gap and latch, and Interaction checks across desktop and coarse-pointer viewports.",
  },
  "why-axe": {
    lang: "ts",
    lines: [
      { text: 'import { expect, test } from "@playwright/test";' },
      { text: 'import { audit } from "@design-axioms/interaction";' },
      { text: "" },
      {
        text: 'test("verifies web-native interaction rules", async ({ page }) => {',
      },
      { text: '  await page.goto("/");' },
      { text: "  const report = await audit(page, { probe: true });" },
      { text: "  expect(report.passed).toBe(true);" },
      { text: "});" },
    ],
  },
  "elements-row": {
    lang: "html",
    lines: [
      { text: '<li class="service-row border-decorative" id="r1">' },
      { text: '  <div data-axm="Switcher" data-axm-attachment="related">' },
      { text: "    <div>" },
      { text: '      <h3 class="text-strong">api</h3>' },
      { text: '      <p class="text-subtle">Running · port 4100</p>' },
      { text: "    </div>" },
      { text: "" },
      { text: "    <axm-choice>", target: "choice" },
      { text: "      <fieldset>", target: "choice" },
      {
        text: '        <legend class="sr-only">Log format for api</legend>',
        target: "choice",
      },
      {
        text: '        <div data-axm="Switcher" data-axm-attachment="fused">',
        target: "choice",
      },
      { text: "          <label data-axm-atom>", target: "choice" },
      {
        text: '            <input type="radio" name="format[r1]" value="text" checked> Text',
        target: "choice",
      },
      { text: "          </label>", target: "choice" },
      { text: "          <label data-axm-atom>", target: "choice" },
      {
        text: '            <input type="radio" name="format[r1]" value="json"> JSON',
        target: "choice",
      },
      { text: "          </label>", target: "choice" },
      { text: "        </div>", target: "choice" },
      { text: "      </fieldset>", target: "choice" },
      { text: "    </axm-choice>", target: "choice" },
      { text: "" },
      { text: "    <axm-popover>", target: "popover" },
      {
        text: '      <button type="button" popovertarget="r1-actions">api actions</button>',
        target: "popover",
      },
      {
        text: '      <div id="r1-actions" popover="auto" class="surface-card">',
        target: "popover",
      },
      { text: '        <ul role="list">', target: "popover" },
      {
        text: '          <li><a class="text-link" href="#r1-logs">View logs</a></li>',
        target: "popover",
      },
      {
        text: '          <li><button type="button" command="show-modal" commandfor="r1-rename">Rename service</button></li>',
        target: "popover",
      },
      {
        text: '          <li><button type="button">Download JSON</button></li>',
        target: "popover",
      },
      { text: "        </ul>", target: "popover" },
      { text: "      </div>", target: "popover" },
      { text: "    </axm-popover>", target: "popover" },
      { text: "  </div>" },
      { text: "" },
      {
        text: '  <dialog id="r1-rename" closedby="closerequest" aria-labelledby="r1-rename-title" class="surface-card">',
        target: "dialog",
      },
      { text: '    <form method="dialog">', target: "dialog" },
      {
        text: '      <h2 id="r1-rename-title">Rename api</h2>',
        target: "dialog",
      },
      {
        text: '      <label for="r1-rename-input">Service name</label>',
        target: "dialog",
      },
      {
        text: '      <input id="r1-rename-input" name="name" value="api" required autofocus>',
        target: "dialog",
      },
      { text: '      <button type="submit">Save</button>', target: "dialog" },
      {
        text: '      <button type="button" command="request-close" commandfor="r1-rename">Cancel</button>',
        target: "dialog",
      },
      { text: "    </form>", target: "dialog" },
      { text: "  </dialog>", target: "dialog" },
      { text: "</li>" },
    ],
  },
};
