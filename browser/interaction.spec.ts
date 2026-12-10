import { expect, test } from "@playwright/test";
import { audit, type AuditReport } from "@design-axioms/interaction";

function ruleStatus(report: AuditReport, id: string): string | undefined {
  return report.results.find((r) => r.id === id)?.status;
}

test("homepage passes Pillar 3 Layer 1a static invariants with zero mutation and zero spacing violations", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("#actions")).toHaveAttribute(
    "data-axm-arrangement",
    /.+/,
  );
  await expect(page.locator("#secondary-actions")).toHaveAttribute(
    "data-axm-arrangement",
    /.+/,
  );
  const before = await page.locator("main").innerHTML();
  const report = await audit(page, { root: "main" });
  const after = await page.locator("main").innerHTML();

  expect(after).toBe(before);
  expect(report.domUnchanged).toBe(true);
  expect(report.layer).toBe("1a-static");
  expect(report.stops.length).toBeGreaterThanOrEqual(10);
  expect(report.hashAudit.linksChecked).toBe(3);
  expect(report.hashAudit.missingArrivalStyle).toEqual([]);
  expect(report.hardFailures).toEqual([]);

  expect(ruleStatus(report, "no-nested-interactive")).toBe("pass");
  expect(ruleStatus(report, "semantic-controls-and-toggles")).toBe("pass");
  expect(ruleStatus(report, "pointer-drag-parity")).toBe("pass");
  expect(ruleStatus(report, "hash-target-visible")).toBe("pass");
  expect(ruleStatus(report, "target-size-minimum")).not.toBe("fail");
  expect(ruleStatus(report, "read-only-audit")).toBe("pass");
  // Static single-frame snapshot must not overclaim unprobed runtime invariants.
  expect(ruleStatus(report, "native-close-request")).toBe("not-probed");
  expect(ruleStatus(report, "state-survives-resize")).toBe("not-probed");
});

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

test("architecture page passes Pillar 3 Layer 1a static invariants with zero mutation and zero spacing violations", async ({
  page,
}) => {
  await page.goto("/architecture/");
  await expect(page.locator("#panel-seam-caption")).toContainText("inline");
  const before = await page.locator("main").innerHTML();
  const report = await audit(page, { root: "main" });
  const after = await page.locator("main").innerHTML();

  expect(after).toBe(before);
  expect(report.domUnchanged).toBe(true);
  expect(report.layer).toBe("1a-static");
  expect(report.stops.length).toBeGreaterThanOrEqual(6);
  expect(report.hardFailures).toEqual([]);
  expect(report.coarseWarnings).toEqual([]);
  expect(ruleStatus(report, "no-nested-interactive")).toBe("pass");
  expect(ruleStatus(report, "semantic-controls-and-toggles")).toBe("pass");
  expect(ruleStatus(report, "pointer-drag-parity")).toBe("pass");
  expect(ruleStatus(report, "target-size-minimum")).toBe("pass");
  expect(ruleStatus(report, "read-only-audit")).toBe("pass");
});
