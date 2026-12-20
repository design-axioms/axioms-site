import { expect, test } from "@playwright/test";
import {
  auditPage,
  type ViewportSpec,
} from "@design-axioms/devtools/playwright";

const DEVTOOLS_ROUTES = [
  "/",
  "/manifesto/",
  "/color/",
  "/layout/",
  "/interaction/",
  "/api/",
  "/nightly/",
] as const;

const VIEWPORTS: readonly ViewportSpec[] = [
  { name: "desktop-1440", width: 1440, height: 900, fontScale: 1 },
  {
    name: "mobile-390",
    width: 390,
    height: 844,
    fontScale: 1,
    pointer: "coarse",
  },
  { name: "zoom200-1440", width: 1440, height: 900, fontScale: 2 },
];

for (const route of DEVTOOLS_ROUTES) {
  test(`${route} passes @design-axioms/devtools overflow, zoom, spacing, latch, and interaction checks`, async ({
    page,
  }) => {
    test.setTimeout(60_000);
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto(route, { waitUntil: "load" });
    if ((await page.locator('main [data-axm="Switcher"]').count()) > 0) {
      await expect(
        page.locator('main [data-axm="Switcher"]:not([data-axm-arrangement])'),
      ).toHaveCount(0);
    }

    const reports = [];
    for (const viewport of VIEWPORTS) {
      const report = await auditPage(page, viewport, {
        interaction: true,
        checkLatch: viewport.fontScale === 1,
      });
      reports.push(report);

      const errorFindings = report.findings.filter(
        (finding) => finding.severity === "error",
      );
      expect(
        errorFindings,
        `${route} @ ${viewport.name} devtools error findings`,
      ).toEqual([]);
      expect(
        report.resizeObserverLoops,
        `${route} @ ${viewport.name} ResizeObserver loops`,
      ).toEqual([]);
    }

    const baseBodyPx = reports[0]!.engine.zoomReadiness.bodyFontSizePx;
    const zoomedBodyPx = reports[2]!.engine.zoomReadiness.bodyFontSizePx;
    expect(
      zoomedBodyPx / Math.max(1, baseBodyPx),
      `${route} 200% root font-size scaling ratio`,
    ).toBeGreaterThanOrEqual(1.5);

    expect(errors).toEqual([]);
  });
}
