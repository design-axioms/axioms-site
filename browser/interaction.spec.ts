import { expect, test } from "@playwright/test";
import { audit, type AuditReport } from "@design-axioms/interaction";

function ruleStatus(report: AuditReport, id: string): string | undefined {
  return report.results.find((r) => r.id === id)?.status;
}

const AUDITED_ROUTES = [
  "/",
  "/manifesto/",
  "/why/",
  "/architecture/",
  "/color/",
  "/color/surfaces.html",
  "/color/reference/grid.html",
  "/color/demo/",
  "/layout/",
  "/interaction/",
  "/interaction/patterns/",
  "/api/",
] as const;

for (const route of AUDITED_ROUTES) {
  test(`${route} passes Pillar 3 Layer 1a static invariants with zero mutation`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto(route);
    if (route === "/") {
      await expect(page.locator("#actions")).toHaveAttribute(
        "data-axm-arrangement",
        /.+/,
      );
      await expect(page.locator("#secondary-actions")).toHaveAttribute(
        "data-axm-arrangement",
        /.+/,
      );
    } else if (route === "/why/") {
      await expect(page.locator("#why-outer-switcher")).toHaveAttribute(
        "data-axm-arrangement",
        /.+/,
      );
      await expect(page.locator("#sw-arrangement-badge")).not.toContainText(
        "Measuring",
      );
      await expect(
        page.locator("#why-sw-overlay .draft-group").first(),
      ).toBeAttached();
    } else if (route === "/architecture/") {
      await expect(page.locator("#panel-seam-caption")).toContainText("inline");
    } else if (route === "/interaction/") {
      await expect(page.locator(".import-fold-toggle").first()).toHaveAttribute(
        "id",
        /.+/,
      );
    } else if (route === "/interaction/patterns/") {
      await expect(page.locator("axm-dismiss-proof")).toHaveAttribute(
        "data-proof",
        "dismiss",
      );
      await expect(page.locator("axm-focus-proof")).toHaveAttribute(
        "data-proof",
        "focus",
      );
      await expect(page.locator("axm-explore-proof")).toHaveAttribute(
        "data-proof",
        "explore",
      );
    }

    // Wait for page-boot hydration (`@design-axioms/layout` + Typebook's lazy
    // `shell.js` / `code-reflow.js`) to settle before snapshotting `main` for
    // the read-only Layer 1a zero-mutation check.
    if ((await page.locator('main [data-axm="Switcher"]').count()) > 0) {
      await expect(
        page.locator('main [data-axm="Switcher"]:not([data-axm-arrangement])'),
      ).toHaveCount(0);
    }
    if ((await page.locator("main .import-fold-toggle").count()) > 0) {
      await expect(
        page.locator("main .import-fold-toggle:not([id])"),
      ).toHaveCount(0);
    }
    const visibleInlineGroups = page.locator(
      'main .code-block > pre.highlighted > code > .wl-l [data-axm-inline="group"]',
    );
    if ((await visibleInlineGroups.count()) > 0) {
      await expect(
        page.locator(
          'main .code-block > pre.highlighted > code > .wl-l [data-axm-inline="group"]:not([data-axm-inline-state])',
        ),
      ).toHaveCount(0);
    }
    await page.evaluate(
      () =>
        new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );

    const before = await page.locator("main").innerHTML();
    const report = await audit(page, { root: "main" });
    const after = await page.locator("main").innerHTML();

    expect(after).toBe(before);
    expect(report.domUnchanged).toBe(true);
    expect(report.layer).toBe("1a-static");
    if (route === "/why/") {
      // Proof 3.1's Problem card intentionally renders an inset overlapping
      // hit box and a hover-only link so readers can see what fails; verify
      // ONLY those intentional anti-patterns trigger and the Solution card
      // passes cleanly.
      expect(report.hardFailures).toHaveLength(1);
      expect(report.hardFailures[0]?.type).toBe("overlap");
      expect(report.hardFailures[0]?.label).toContain("Open notes");
      expect(ruleStatus(report, "pointer-drag-parity")).toBe("warn");
      const solutionReport = await audit(page, { root: "#mod-sol-stage" });
      expect(solutionReport.hardFailures).toEqual([]);
      expect(ruleStatus(solutionReport, "pointer-drag-parity")).toBe("pass");
      expect(ruleStatus(solutionReport, "target-size-minimum")).toBe("pass");
    } else {
      expect(report.hardFailures, `${route} hardFailures`).toEqual([]);
      expect(ruleStatus(report, "target-size-minimum")).not.toBe("fail");
      expect(ruleStatus(report, "pointer-drag-parity")).toBe("pass");
    }
    expect(ruleStatus(report, "no-nested-interactive")).toBe("pass");
    expect(ruleStatus(report, "semantic-controls-and-toggles")).toBe("pass");
    expect(ruleStatus(report, "read-only-audit")).toBe("pass");
    expect(ruleStatus(report, "native-close-request")).toBe("not-probed");
    expect(ruleStatus(report, "state-survives-resize")).toBe("not-probed");

    if (route === "/") {
      expect(report.stops.length).toBeGreaterThanOrEqual(10);
      expect(report.hashAudit.linksChecked).toBe(3);
      expect(report.hashAudit.missingArrivalStyle).toEqual([]);
      expect(ruleStatus(report, "hash-target-visible")).toBe("pass");
    } else if (route === "/architecture/") {
      expect(report.stops.length).toBeGreaterThanOrEqual(6);
      expect(report.coarseWarnings).toEqual([]);
      expect(ruleStatus(report, "target-size-minimum")).toBe("pass");
    }

    expect(errors).toEqual([]);
  });
}

test("homepage passes Pillar 3 Layer 1b probed resize, close-request, and focus-return checks", async ({
  page,
}) => {
  await page.goto("/#session");
  const openBtn = page.getByRole("button", {
    name: "Open investigation notes",
  });
  await openBtn.click();
  await expect(page.getByRole("dialog")).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(openBtn).toBeFocused();

  const report = await audit(page, { root: "main", probe: true });
  expect(report.layer).toBe("1b-probed");
  expect(report.probes?.resizeChecked).toBe(true);
  expect(report.probes?.overlayProbed).toBe(true);
  expect(ruleStatus(report, "state-survives-resize")).toBe("pass");
  expect(ruleStatus(report, "native-close-request")).toBe("pass");
  expect(ruleStatus(report, "focus-survives-close")).toBe("pass");
  expect(ruleStatus(report, "target-size-minimum")).not.toBe("fail");
});

test("/interaction/patterns/ passes Layer 1b probed audit and runs relocated 3.2/3.3/3.4 proofs", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/interaction/patterns/");

  // Relocated 3.2 Dismiss proof (<axm-dismiss-proof>)
  const dismissProof = page.locator("axm-dismiss-proof");
  await dismissProof.getByRole("radio", { name: /IME/ }).click();
  await dismissProof.locator('[data-role="esc-btn"]').click();
  await expect(dismissProof.locator('[data-role="prob-badge"]')).toContainText(
    "draft lost",
  );
  await expect(dismissProof.locator('[data-role="sol-badge"]')).toContainText(
    "draft kept",
  );
  await dismissProof.getByRole("radio", { name: /Android Back/ }).click();
  await dismissProof.locator('[data-close-channel="Xbox B"]').click();
  await expect(dismissProof.locator('[data-role="prob-badge"]')).toContainText(
    "Xbox B ignored",
  );
  await expect(dismissProof.locator('[data-role="sol-badge"]')).toContainText(
    "Dismissed via Xbox B",
  );

  // Relocated 3.3 Explore vs. Commit proof (<axm-explore-proof>)
  const exploreProof = page.locator("axm-explore-proof");
  await exploreProof.getByRole("radio", { name: "Keyboard" }).click();
  await exploreProof.locator('[data-role="tab-next"]').click();
  await expect(exploreProof.locator('[data-role="prob-active"]')).toHaveText(
    "Active: Staging",
  );
  await expect(exploreProof.locator('[data-role="sol-active"]')).toHaveText(
    "Active: Production",
  );
  await exploreProof.locator('[data-role="enter-btn"]').click();
  await expect(exploreProof.locator('[data-role="sol-active"]')).toHaveText(
    "Active: Staging",
  );

  // Relocated 3.4 Focus Continuity & Reorder Boundary proof (<axm-focus-proof>)
  const focusProof = page.locator("axm-focus-proof");
  await focusProof
    .getByRole("radio", { name: "Button disables at list boundary" })
    .click();
  const solUpBtn = focusProof.getByRole("button", {
    name: "Move Up: Verify index scan",
    exact: true,
  });
  await solUpBtn.focus();
  await page.keyboard.press("Enter");
  await expect(solUpBtn).toHaveAttribute("aria-disabled", "true");
  await expect(solUpBtn).toBeFocused();
  await expect(focusProof.locator('[data-role="reorder-badge"]')).toContainText(
    "Focus kept",
  );

  // Run Layer 1b probed audit on /interaction/patterns/
  const report = await audit(page, { root: "main", probe: true });
  expect(report.layer).toBe("1b-probed");
  expect(report.hardFailures).toEqual([]);
  expect(ruleStatus(report, "state-survives-resize")).toBe("pass");
  expect(ruleStatus(report, "target-size-minimum")).not.toBe("fail");
  expect(errors).toEqual([]);
});

test("/interaction/rig/ maintains strict epistemic isolation from Typebook and Axiomatic Color", async ({
  page,
}) => {
  const errors: string[] = [];
  const requestedUrls: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (req) => requestedUrls.push(req.url()));

  await page.goto("/interaction/rig/");
  await expect(page.locator("#stations-root")).toBeVisible();

  const backLink = page.getByRole("link", {
    name: /Back to Axiomatic Interaction/i,
  });
  await expect(backLink).toHaveAttribute("href", "../index.html");

  // Zero Typebook shell, reader.js, reader.css, or Axiomatic Color reactive stylesheets
  expect(requestedUrls.some((u) => u.includes("_reader/"))).toBe(false);
  expect(requestedUrls.some((u) => u.includes("assets/color.css"))).toBe(false);
  expect(requestedUrls.some((u) => u.includes("assets/site.css"))).toBe(false);
  const styleSummary = await page.evaluate(() => {
    const sheets = [
      ...document.querySelectorAll('link[rel="stylesheet"], style'),
    ];
    return sheets.map((el) =>
      el.tagName === "LINK"
        ? ((el as HTMLLinkElement).getAttribute("href") ?? "")
        : (el.textContent?.slice(0, 120) ?? ""),
    );
  });
  for (const entry of styleSummary) {
    expect(entry).not.toContain("reader.css");
    expect(entry).not.toContain("@layer axm");
  }
  expect(errors).toEqual([]);
});

test("/layout/studies/sizing/ preserves its sealed .comparison monospace ch stage and Layout labs load cleanly", async ({
  page,
}) => {
  const errors: string[] = [];
  const failedRequests: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (res) => {
    if (res.status() >= 400)
      failedRequests.push(`${res.status()} ${res.url()}`);
  });

  await page.goto("/layout/studies/sizing/");
  const backLink = page.getByRole("link", { name: /Axiomatic Layout/i });
  await expect(backLink).toHaveAttribute("href", "../../index.html");

  const comparison = page.locator(".comparison").first();
  await expect(comparison).toBeVisible();
  const fontFamily = await comparison.evaluate(
    (el) => getComputedStyle(el).fontFamily,
  );
  expect(fontFamily.toLowerCase()).toMatch(/mono|courier|menlo|consolas/);

  for (const lab of [
    "/layout/playground/",
    "/layout/byoc/",
    "/layout/studies/showcase/",
    "/layout/studies/reading-path/",
  ]) {
    await page.goto(lab);
    await expect(page.locator("body")).toBeVisible();
  }

  expect(failedRequests).toEqual([]);
  expect(errors).toEqual([]);
});

for (const viewport of [
  { name: "mobile-390", width: 390, height: 844 },
  { name: "desktop-1440", width: 1440, height: 900 },
] as const) {
  test(`overflowing tables, code blocks, and API signatures pass Layer 1b scroll reachability at ${viewport.name}`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.setViewportSize({
      width: viewport.width,
      height: viewport.height,
    });

    for (const route of [
      "/architecture/",
      "/interaction/",
      "/functions/layout.registerAuthoredComposition.html",
    ]) {
      await page.goto(route, { waitUntil: "load" });
      await page.evaluate(
        () =>
          new Promise<void>((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      );
      if (route === "/architecture/") {
        const scrollTable = page.locator("axiomatic-scroll.data-table-wrap");
        await expect(scrollTable).toHaveCount(1);
        if (viewport.width <= 390) {
          await expect(scrollTable).toHaveAttribute("tabindex", "0");
        }
      }
      const report = await audit(page, { root: "main", probe: true });
      const scrollResult = report.results.find(
        (r) => r.id === "scrollable-region-focusable",
      );
      expect(
        scrollResult?.status,
        `${route} @ ${viewport.name} scrollable-region-focusable (${scrollResult?.detail ?? ""})`,
      ).not.toBe("fail");
    }

    expect(errors).toEqual([]);
  });
}
