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
      "Color and Layout: `pnpm add @design-axioms/color@alpha @design-axioms/layout@alpha`",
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
        text: '<!-- Non-modal controls: <dialog popover="auto"> + light-DOM range + native radios -->',
      },
      {
        text: '<button type="button" popovertarget="site-theme-popover">Theme</button>',
      },
      {
        text: '<dialog id="site-theme-popover" popover="auto" aria-labelledby="site-theme-title">',
      },
      { text: '  <h2 id="site-theme-title">Theme &amp; contrast</h2>' },
      { text: '  <label for="brand-hue">Brand hue</label>' },
      {
        text: '  <input id="brand-hue" type="range" class="axm-color-slider" min="0" max="360" />',
      },
      { text: "</dialog>" },
    ],
    install:
      "Interaction patterns ship zero runtime JS into production bundles — write standard Baseline HTML directly.",
  },
  "home-audit": {
    lang: "ts",
    lines: [
      { text: 'import { expect, test } from "@playwright/test";' },
      { text: 'import AxeBuilder from "@axe-core/playwright";' },
      { text: 'import { audit } from "@design-axioms/interaction";' },
      { text: "" },
      {
        text: 'test("passes axe-core and Axiomatic interaction checks", async ({ page }) => {',
      },
      { text: '  await page.goto("/");' },
      {
        text: "  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);",
      },
      { text: "" },
      {
        text: "  const report = await audit(page, { probe: true });",
      },
      {
        text: "  expect(report.passed).toBe(true);",
      },
      {
        text: "  expect(report.domUnchanged).toBe(true);",
      },
      { text: "});" },
    ],
    install:
      "Install as a devDependency: `pnpm add -D @design-axioms/interaction@alpha`. Without `{ probe: true }`, behavioral checks report `not-probed`.",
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
};
