import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const auditorIife = fs.readFileSync(
  path.resolve(
    import.meta.dirname,
    "../node_modules/@design-axioms/interaction/dist/auditor.iife.js",
  ),
  "utf8",
);

interface BrowserAuditOutput {
  readonly domIntact: boolean;
  readonly stopCount: number;
  readonly hashLinksChecked: number;
  readonly missingFocusStyle: readonly string[];
  readonly hardFailures: readonly string[];
  readonly coarseWarnings: readonly string[];
  readonly byId: Record<string, { status: string; detail: string }>;
}

async function runSiteAudit(
  page: import("@playwright/test").Page,
  observed: Record<string, unknown> = {},
): Promise<BrowserAuditOutput> {
  await page.addScriptTag({ content: auditorIife });
  return page.evaluate((obs) => {
    const api = (
      window as unknown as {
        __axmAuditor: {
          auditSnapshot(
            el: Element,
            observed?: Record<string, unknown>,
          ): {
            kernel: { stops: readonly unknown[] };
            hashAudit: {
              linksChecked: number;
              missingFocusStyle: readonly string[];
            };
            spacing: {
              hardFailures: readonly { label: string }[];
              coarseWarnings: readonly { label: string }[];
            };
            results: Array<{ id: string; status: string; detail: string }>;
          };
        };
      }
    ).__axmAuditor;
    const root = document.querySelector("main") ?? document.body;
    const before = root.innerHTML;
    const audit = api.auditSnapshot(root, obs);
    const after = root.innerHTML;
    const byId: Record<string, { status: string; detail: string }> = {};
    for (const r of audit.results) {
      byId[r.id] = { status: r.status, detail: r.detail };
    }
    return {
      domIntact: before === after,
      stopCount: audit.kernel.stops.length,
      hashLinksChecked: audit.hashAudit.linksChecked,
      missingFocusStyle: audit.hashAudit.missingFocusStyle,
      hardFailures: audit.spacing.hardFailures.map((x) => x.label),
      coarseWarnings: audit.spacing.coarseWarnings.map((x) => x.label),
      byId,
    };
  }, observed);
}

test("homepage passes Pillar 3 Layer 1a static invariants with zero mutation and zero spacing violations", async ({
  page,
}) => {
  await page.goto("/");
  const report = await runSiteAudit(page);

  expect(report.domIntact).toBe(true);
  expect(report.stopCount).toBeGreaterThanOrEqual(10);
  expect(report.hashLinksChecked).toBe(3);
  expect(report.missingFocusStyle).toEqual([]);
  expect(report.hardFailures).toEqual([]);

  expect(report.byId.I1?.status).toBe("pass");
  expect(report.byId.I2?.status).toBe("pass");
  expect(report.byId.I7?.status).toBe("pass");
  expect(report.byId.I8?.status).toBe("pass");
  expect(report.byId.I9?.status).not.toBe("fail");
  expect(report.byId.I10?.status).toBe("pass");
  // Static single-frame snapshot must not overclaim unprobed runtime invariants.
  expect(report.byId.I3?.status).toBe("not-probed");
  expect(report.byId.I5?.status).toBe("not-probed");
});

test("notes dialog passes Pillar 3 Layer 1b close-request and createReturnPolicy checks", async ({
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

  const report = await runSiteAudit(page, {
    closeRequestVerified: true,
    focusReturnVerified: true,
  });
  expect(report.domIntact).toBe(true);
  expect(report.byId.I3?.status).toBe("pass");
  expect(report.byId.I6?.status).toBe("pass");
  expect(report.byId.I9?.status).not.toBe("fail");
});

test("architecture page passes Pillar 3 Layer 1a static invariants with zero mutation and zero spacing violations", async ({
  page,
}) => {
  await page.goto("/architecture/");
  const report = await runSiteAudit(page);

  expect(report.domIntact).toBe(true);
  expect(report.stopCount).toBeGreaterThanOrEqual(6);
  expect(report.hardFailures).toEqual([]);
  expect(report.coarseWarnings).toEqual([]);
  expect(report.byId.I1?.status).toBe("pass");
  expect(report.byId.I2?.status).toBe("pass");
  expect(report.byId.I7?.status).toBe("pass");
  expect(report.byId.I9?.status).toBe("pass");
  expect(report.byId.I10?.status).toBe("pass");
});
