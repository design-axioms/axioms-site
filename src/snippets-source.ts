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
      "Color and Layout: `pnpm add @design-axioms/color @design-axioms/layout`",
  },
  "home-interaction": {
    lang: "ts",
    lines: [
      {
        text: 'import { createReturnPolicy, installAdjust } from "@design-axioms/interaction/shims";',
      },
      { text: "" },
      {
        text: "// Recover focus if a dialog or popover trigger disappears while open",
      },
      { text: "const returnFocus = createReturnPolicy([" },
      { text: '  { kind: "invokerIfConnected", element: openNotes },' },
      { text: '  { kind: "element", element: sessionLink },' },
      { text: "]);" },
      { text: 'notesDialog.addEventListener("close", () => returnFocus());' },
      { text: "" },
      {
        text: "// Pointer capture, bounds, RTL, and keyboard stepping on one handle",
      },
      { text: "installAdjust(grip, {" },
      { text: "  min: lower, max: upper, step: 8, coarseStep: 32," },
      { text: "  directionElement: frame, preserveFocusOnPointerDown: true," },
      {
        text: "  getValue: () => actual, onChange: (next) => applyWidth(next),",
      },
      { text: "});" },
    ],
    install:
      "Interaction helpers (zero dependencies): `pnpm add @design-axioms/interaction`",
  },
  "home-audit": {
    lang: "ts",
    lines: [
      { text: 'import AxeBuilder from "@axe-core/playwright";' },
      {
        text: 'import { auditSnapshot } from "@design-axioms/interaction/auditor";',
      },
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
        text: '  const report = await page.evaluate(() => auditSnapshot(document.querySelector("main")!));',
      },
      {
        text: '  expect(report.results.filter((r) => r.status === "fail")).toEqual([]);',
      },
      { text: "});" },
    ],
    install:
      "Read-only DOM audit. Checks that require live interaction report `NOT-PROBED` until a browser probe runs them.",
  },
  "why-axe": {
    lang: "ts",
    lines: [
      {
        text: 'import { auditSnapshot } from "@design-axioms/interaction/auditor";',
      },
      { text: "// Run beside @axe-core/playwright on any page:" },
      {
        text: 'const report = await page.evaluate(() => auditSnapshot(document.querySelector("main")!));',
      },
      {
        text: 'expect(report.results.filter((r) => r.status === "fail")).toEqual([]);',
      },
    ],
  },
};
