import { expect, test } from "@playwright/test";
import {
  auditPage,
  type ViewportSpec,
} from "@design-axioms/devtools/playwright";

const DEVTOOLS_ROUTES = [
  "/",
  "/manifesto/",
  "/architecture/",
  "/color/",
  "/color/surfaces.html",
  "/color/reference/grid.html",
  "/color/demo/",
  "/layout/",
  "/interaction/",
  "/interaction/patterns/",
  "/elements/",
  "/api/",
  "/nightly/",
  "/functions/layout.registerAuthoredComposition.html",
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
  test(`${route} passes @design-axioms/devtools overflow, zoom, spacing, latch, static interaction, and Layer 1b behavioral checks`, async ({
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
    if ((await page.locator('main [data-axm="Grid"]').count()) > 0) {
      await expect(
        page.locator('main [data-axm="Grid"]:not([data-axm-columns])'),
      ).toHaveCount(0);
    }

    const seenOverlayTriggers = new Set<string>();
    let resizeProbed = false;
    const reports = [];
    for (const viewport of VIEWPORTS) {
      const shouldResize = !resizeProbed && (viewport.fontScale ?? 1) === 1;
      const report = await auditPage(page, viewport, {
        interaction: true,
        probe: {
          resize: shouldResize,
          overlay: true,
          scroll: true,
          seenOverlayTriggers,
        },
        checkLatch: (viewport.fontScale ?? 1) === 1,
      });
      if (report.interactionProbes?.resizeChecked) {
        resizeProbed = true;
      }
      if (report.interactionProbes?.overlayTriggerKey) {
        seenOverlayTriggers.add(report.interactionProbes.overlayTriggerKey);
      }
      reports.push(report);

      if (route === "/architecture/" && viewport.width <= 390) {
        const scrollTable = page.locator("axiomatic-scroll.data-table-wrap");
        await expect(scrollTable).toHaveCount(1);
        await expect(scrollTable).toHaveAttribute("tabindex", "0");
      }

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
      expect(
        report.checkStatuses.find((s) => s.check === "interaction-probes")
          ?.status,
        `${route} @ ${viewport.name} Layer 1b interaction-probes status`,
      ).toBe("complete");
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
