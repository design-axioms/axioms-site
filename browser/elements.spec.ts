import { expect, test } from "@playwright/test";

test.describe("/elements/ Stress Bench (RFC 0004)", () => {
  test("zero-script specimen works natively with zero <script> tags", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto("/elements/specimen/no-script.html", { waitUntil: "load" });
    await expect(page.locator("script")).toHaveCount(0);

    // 1. Native radio + CSS :has() toggles text/json log preview
    const r1 = page.locator("#r1");
    await expect(r1.locator('[data-log="text"]')).toBeVisible();
    await expect(r1.locator('[data-log="json"]')).toBeHidden();
    await r1.locator("label", { hasText: "JSON" }).click();
    await expect(r1.locator('[data-log="json"]')).toBeVisible();
    await expect(r1.locator('[data-log="text"]')).toBeHidden();

    // 2. Native popover="auto" opens, stays independent, and light-dismisses onto Filter input
    const trigger = page.locator("#r1-actions-trigger");
    const panel = page.locator("#r1-actions");
    await expect(panel).toBeHidden();
    await trigger.click();
    await expect(panel).toBeVisible();

    const filter = page.locator("#filter-services");
    await filter.click();
    await expect(panel).toBeHidden();
    await expect(filter).toBeFocused();

    // 3. Native command="show-modal" opens dialog; command="request-close" cancels cleanly
    await trigger.click();
    await expect(panel).toBeVisible();
    await panel.getByRole("button", { name: "Rename service" }).click();
    const dialog = page.locator("#r1-rename");
    await expect(dialog).toBeVisible();
    await expect(page.locator("#r1-rename-input")).toBeFocused();
    await dialog.getByRole("button", { name: "Cancel" }).click();
    await expect(dialog).toBeHidden();

    expect(errors).toEqual([]);
  });

  test("native modal close reaches cancel before the host can consume Escape", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      // The VS Code integrated browser forwards unhandled Escape to the editor.
      window.addEventListener("keydown", (event) => {
        if (
          event.isTrusted &&
          event.key === "Escape" &&
          !event.defaultPrevented
        ) {
          event.preventDefault();
          event.stopPropagation();
        }
      });
    });
    await page.goto("/elements/");
    await page.check("[name=el-proof][value=modal]");
    for (const side of ["prob", "sol"]) {
      const id = `#pm-${side}`;
      const dialog = page.locator(`${id}-dialog`);
      await page.click(`${id}-trigger`);
      await page.click(`${id}-menu button`);
      await dialog.evaluate((el) =>
        el.addEventListener("cancel", (event) => event.preventDefault(), {
          once: true,
        }),
      );
      await page.keyboard.press("Escape");
      await expect(dialog).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(page.locator(`${id}-pin`)).toContainText(
        side === "sol" ? "api actions" : "Focus →",
      );
      await page.click(`${id}-trigger`);
      await page.click(`${id}-menu button`);
      await dialog.getByRole("button", { name: "Cancel" }).click();
      await expect(dialog).toBeHidden();
    }
  });

  test("narrow proof keeps the guide and both stages in place across trials", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 640, height: 920 });
    await page.goto("/elements/");
    const measure = () =>
      page.locator(".elements-proof-shell").evaluate((shell) => {
        const top = shell.getBoundingClientRect().top;
        return [
          ...shell.querySelectorAll(
            "[data-axm-active=true] :is(.elements-proof-controls, .elements-proof-stage)",
          ),
        ].map((el) => Math.round(el.getBoundingClientRect().top - top));
      });
    await expect(
      page.locator("[data-proof-panel=focus] .elements-proof-grid"),
    ).toHaveAttribute("data-axm-columns", "1");
    await page.evaluate(() => document.fonts.ready);
    const baseline = await measure();
    expect(baseline).toHaveLength(3);
    for (const scenario of ["focus", "modal", "dismiss", "regime"]) {
      await page.check(`[name=el-proof][value=${scenario}]`);
      expect(await measure()).toEqual(baseline);
      if (scenario === "dismiss")
        await page.click('[data-close-channel="VoiceOver Z-scrub"]');
      if (scenario === "regime")
        await page.click("[data-proof-action=toggle-forced-colors]");
      expect(await measure()).toEqual(baseline);
    }
  });

  test("#elements-proof keeps geometry locked and pins left/right outcomes across all 4 tabs", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto("/elements/", { waitUntil: "load" });

    // Cross-state layout coherence: stepping across all four scenarios keeps the
    // scenario rail, action bar, frame height, and 2-up stage baselines locked.
    await expect(
      page.locator(
        '[data-proof-panel="focus"] .elements-proof-grid[data-axm-columns="2"]',
      ),
    ).toHaveCount(1);
    const measureProofGeometry = async (scenario: string) => {
      await page.locator(`input[name="el-proof"][value="${scenario}"]`).check();
      return page.evaluate((name) => {
        const rail = document
          .querySelector(".elements-proof-rail")!
          .getBoundingClientRect();
        const bar = document
          .getElementById("el-proof-pad")!
          .getBoundingClientRect();
        const frame = document
          .getElementById("elements-proof")!
          .getBoundingClientRect();
        const stages = [
          ...document.querySelectorAll(
            `[data-proof-panel="${name}"] .elements-proof-stage`,
          ),
        ].map((el) => el.getBoundingClientRect());
        return {
          barOffsetFromRail: Math.round(bar.top - rail.top),
          barLeftDelta: Math.abs(Math.round(bar.left - rail.left)),
          barHeight: Math.round(bar.height),
          frameHeight: Math.round(frame.height),
          stageTopDelta: Math.abs(
            (stages[0]?.top ?? 0) - (stages[1]?.top ?? 0),
          ),
          stageBottomDelta: Math.abs(
            (stages[0]?.bottom ?? 0) - (stages[1]?.bottom ?? 0),
          ),
        };
      }, scenario);
    };

    const gFocus = await measureProofGeometry("focus");
    const gModal = await measureProofGeometry("modal");
    const gDismiss = await measureProofGeometry("dismiss");
    const gRegime = await measureProofGeometry("regime");
    for (const g of [gFocus, gModal, gDismiss, gRegime]) {
      expect(g.barLeftDelta).toBeLessThanOrEqual(2);
      expect(g.stageTopDelta).toBeLessThanOrEqual(2);
      expect(g.stageBottomDelta).toBeLessThanOrEqual(2);
      expect(
        Math.abs(gFocus.barOffsetFromRail - g.barOffsetFromRail),
      ).toBeLessThanOrEqual(1);
      expect(Math.abs(gFocus.barHeight - g.barHeight)).toBeLessThanOrEqual(1);
      expect(Math.abs(gFocus.frameHeight - g.frameHeight)).toBeLessThanOrEqual(
        2,
      );
    }

    // Light-dismiss focus: direct clicks pin visible evidence on both stages simultaneously
    await page.locator('input[name="el-proof"][value="focus"]').check();
    await page.locator("#pf-prob-trigger").click();
    await expect(page.locator("#pf-prob-menu")).toBeVisible();
    await page.locator("#pf-prob-filter").click();
    await expect(page.locator("#pf-prob-trigger")).toBeFocused();
    await expect(page.locator("#pf-prob-trigger")).toHaveAttribute(
      "data-focus-pin",
      "fail",
    );
    await expect(page.locator("#pf-prob-pin")).toBeVisible();
    await expect(page.locator("#pf-prob-pin")).toContainText(
      "Focus → api actions",
    );

    await page.locator("#pf-sol-trigger").click();
    await expect(page.locator("#pf-sol-menu")).toBeVisible();
    await page.locator("#pf-sol-filter").click();
    await expect(page.locator("#pf-sol-filter")).toBeFocused();
    await expect(page.locator("#pf-sol-filter")).toHaveAttribute(
      "data-focus-pin",
      "pass",
    );
    await expect(page.locator("#pf-sol-pin")).toBeVisible();
    await expect(page.locator("#pf-sol-pin")).toContainText(
      "Focus → Filter services",
    );
    // Left stage keeps its pinned failure evidence visible while right side succeeded
    await expect(page.locator("#pf-prob-trigger")).toHaveAttribute(
      "data-focus-pin",
      "fail",
    );
    await expect(page.locator("#pf-prob-pin")).toBeVisible();

    // Popover -> Modal: both sides pin their focus outcomes simultaneously
    await page.locator('input[name="el-proof"][value="modal"]').check();
    await page.locator("#pm-prob-trigger").click();
    await page.locator("#pm-prob-menu button").click();
    await expect(page.locator("#pm-prob-dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#pm-prob-dialog")).toBeHidden();
    await expect(page.locator("#pm-prob-pin")).toHaveAttribute(
      "data-tone",
      "fail",
    );
    await expect(page.locator("#pm-prob-pin")).toContainText(
      /Focus → (<body>|#content)/,
    );

    await page.locator("#pm-sol-trigger").click();
    await page.locator("#pm-sol-menu button").click();
    await expect(page.locator("#pm-sol-dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#pm-sol-dialog")).toBeHidden();
    await expect(page.locator("#pm-sol-trigger")).toBeFocused();
    await expect(page.locator("#pm-sol-trigger")).toHaveAttribute(
      "data-focus-pin",
      "pass",
    );
    await expect(page.locator("#pm-sol-pin")).toBeVisible();
    // Left stage still shows its pinned focus-lost trace beside right stage's return
    await expect(page.locator("#pm-prob-pin")).toBeVisible();

    // Cross-host CloseRequest: mirrored viewports respond to remote platform gestures with pinned trace
    await page.locator('input[name="el-proof"][value="dismiss"]').check();
    await expect(page.locator("#pd-prob-dialog")).toBeVisible();
    await expect(page.locator("#pd-sol-dialog")).toBeVisible();
    await page.locator('#el-proof-pad [data-close-channel="Xbox B"]').click();
    await expect(page.locator("#pd-prob-dialog")).toBeVisible();
    await expect(page.locator("#pd-prob-dialog")).toHaveAttribute(
      "data-focus-pin",
      "fail",
    );
    await expect(page.locator("#pd-prob-pin")).toBeVisible();
    await expect(page.locator("#pd-sol-dialog")).toBeHidden();
    await expect(page.locator("#pd-sol-pin")).toBeVisible();
    await expect(page.locator("#pd-prob-pin")).toContainText(
      "Xbox B → still open",
    );
    await expect(page.locator("#pd-sol-pin")).toContainText("Xbox B");
    await page
      .locator('#el-proof-pad [data-proof-action="dismiss-reopen"]')
      .click();
    await expect(page.locator("#pd-sol-dialog")).toBeVisible();

    // Overlay borders: local Forced Colors preview strips shadow-only boundary and pins traces
    await page.locator('input[name="el-proof"][value="regime"]').check();
    await page
      .locator('#el-proof-pad [data-proof-action="toggle-forced-colors"]')
      .click();
    await expect(page.locator("#pr-prob-viewport")).toHaveClass(/fc-simulate/);
    await expect(page.locator("#pr-sol-viewport")).toHaveClass(/fc-simulate/);
    await expect(page.locator("#pr-prob-overlay")).toHaveCSS(
      "box-shadow",
      "none",
    );
    await expect(page.locator("#pr-prob-overlay")).toHaveCSS(
      "border-top-width",
      "0px",
    );
    await expect(page.locator("#pr-sol-overlay")).toHaveCSS(
      "border-top-width",
      "1px",
    );
    await expect(page.locator("#pr-prob-pin")).toBeVisible();
    await expect(page.locator("#pr-sol-pin")).toBeVisible();
    await expect(page.locator("#pr-prob-pin")).toHaveAttribute(
      "data-tone",
      "fail",
    );
    await expect(page.locator("#pr-sol-pin")).toHaveAttribute(
      "data-tone",
      "pass",
    );
    await page
      .locator('#el-proof-pad [data-proof-action="toggle-forced-colors"]')
      .click();

    expect(errors).toEqual([]);
  });

  test("Experiments 1, 2, and 3 work end-to-end inside the Stress Bench iframe", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto("/elements/", { waitUntil: "load" });
    const frame = page.frameLocator("#elements-specimen-frame");
    await expect(frame.locator("#r1")).toBeVisible();

    // Inner <axm-choice> track carries Layout Switcher attributes and hydrates cleanly
    await expect(frame.locator("#r1 .choice-track")).toHaveAttribute(
      "data-axm",
      "Switcher",
    );
    await expect(frame.locator("#r1 .choice-track")).toHaveAttribute(
      "data-axm-arrangement",
      /^(row|column)$/,
    );

    // Viewport width readout matches the actual iframe width (including wider widths via horizontal stage scroll)
    const initialWidth = await page
      .locator("#elements-width-number")
      .inputValue();
    await page.locator("#elements-width-number").fill("800");
    await expect
      .poll(async () =>
        Math.round(
          (await page.locator("#elements-specimen-frame").boundingBox())
            ?.width ?? 0,
        ),
      )
      .toBe(800);
    await page.locator("#elements-width-number").fill(initialWidth);
    await expect
      .poll(async () =>
        Math.round(
          (await page.locator("#elements-specimen-frame").boundingBox())
            ?.width ?? 0,
        ),
      )
      .toBe(Number(initialWidth));

    // Source pane renders the highlighted authored HTML inside an <axiomatic-scroll> region
    await expect(page.locator("#elements-authored-source code")).toContainText(
      "<axm-popover>",
    );

    // Row controls stay visible on-screen inside the Switcher container atom without horizontal overflow
    const r1Geometry = await frame.locator("#r1").evaluate((row) => {
      const doc = row.ownerDocument.documentElement;
      const choice = row.querySelector("axm-choice");
      const rect = choice?.getBoundingClientRect();
      return {
        overflowX: doc.scrollWidth - doc.clientWidth,
        choiceWidth: Math.round(rect?.width ?? 0),
        choiceRight: Math.round(rect?.right ?? 0),
        clientWidth: doc.clientWidth,
      };
    });
    expect(r1Geometry.overflowX).toBe(0);
    expect(r1Geometry.choiceWidth).toBeGreaterThanOrEqual(80);
    expect(r1Geometry.choiceRight).toBeLessThanOrEqual(r1Geometry.clientWidth);

    // Experiment 1: native light-dismiss preserves focus on Filter services
    await frame.locator("#r1-actions-trigger").click();
    await expect(frame.locator("#r1-actions")).toBeVisible();
    await frame.locator("#filter-services").click();
    await expect(frame.locator("#r1-actions")).toBeHidden();
    await expect(frame.locator("#filter-services")).toBeFocused();

    // Experiment 2: Popover -> Modal with candidate focus handoff + Focus lens top-layer overlay + rename propagation
    await page
      .locator("details.elements-panel summary", {
        hasText: "Change the conditions",
      })
      .click();
    await page.locator("#exp-handoff").check();
    await page.locator('input[name="el-lens"][value="focus"]').check();
    await frame.locator("#r1-actions-trigger").click();
    await expect(frame.locator("#r1-actions")).toBeVisible();
    await frame
      .locator("#r1-actions")
      .getByRole("button", { name: "Rename service" })
      .click();
    await expect(frame.locator("#r1-rename")).toBeVisible();
    // Focus lens promotes its manual popover to top layer above the open modal dialog
    await expect(
      frame.locator("#specimen-lens-overlay:popover-open .lens-box"),
    ).not.toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(frame.locator("#r1-rename")).toBeHidden();
    await expect(frame.locator("#r1-actions-trigger")).toBeFocused();
    await page.locator('input[name="el-lens"][value="normal"]').check();

    // Renaming a service updates row-local labels, dialog heading/input, and Download JSON metadata
    await frame.locator("#r1-actions-trigger").click();
    await frame
      .locator("#r1-actions")
      .getByRole("button", { name: "Rename service" })
      .click();
    await frame.locator("#r1-rename-input").fill("gateway");
    await frame.locator('#r1-rename button[type="submit"]').click();
    await expect(frame.locator("#r1-name")).toHaveText("gateway");
    await expect(frame.locator("#r1-actions-trigger")).toHaveText(
      "gateway actions",
    );
    await expect(frame.locator("#r1-rename-title")).toHaveText(
      "Rename gateway",
    );
    await expect(
      frame.locator('#r1 button[data-action="download"]'),
    ).toHaveAttribute("data-service", "gateway");

    // Entering corner mode reconciles an active filter so #r1 remains visible
    await frame.locator("#filter-services").fill("workers");
    await expect(frame.locator("#r1")).toBeHidden();
    await page.locator('input[name="el-corner"][value="bottom-right"]').check();
    await expect(frame.locator("#r1")).toBeVisible();
    await page.locator('input[name="el-corner"][value="flow"]').check();

    // Experiment 3: 20 repeated rows keep independent radios and popovers, and JSON mode upgrades to <typebook-json>
    await page.locator('input[name="el-rows"][value="20"]').check();
    const r17 = frame.locator("#r17");
    await expect(r17).toBeVisible();
    await r17.scrollIntoViewIfNeeded();
    await r17.locator("label", { hasText: "JSON" }).click();
    const r17Json = r17.locator('typebook-json[data-log="json"]');
    await expect(r17Json).toBeVisible();
    await expect
      .poll(async () => (await r17Json.boundingBox())?.height ?? 0)
      .toBeGreaterThan(24);
    await expect(frame.locator('#r1 [data-log="text"]')).toBeVisible();
    await frame.locator("#r17-actions-trigger").scrollIntoViewIfNeeded();
    await frame.locator("#r17-actions-trigger").click();
    const r17Actions = frame.locator("#r17-actions");
    await expect(r17Actions).toBeVisible();
    // Let the @starting-style open transition settle so WebKit's click
    // actionability check does not scroll the anchored popover mid-animation.
    await r17Actions.evaluate((el) =>
      Promise.all(el.getAnimations().map((animation) => animation.finished)),
    );

    // Clicking an in-page link inside a popover menu closes it cleanly, and Structure lens tracks scrolled rows
    await page.locator('input[name="el-lens"][value="structure"]').check();
    await expect(
      frame.locator("#specimen-lens-overlay .lens-tag", {
        hasText: "#r17-actions (:popover-open)",
      }),
    ).toBeVisible();
    await page.locator('input[name="el-lens"][value="normal"]').check();

    await r17Actions.getByRole("link", { name: "View logs" }).click();
    await expect(r17Actions).toBeHidden();

    // Hiding a row with an open modal dialog closes its top-layer overlay and updates visible count telemetry
    await frame.locator("#r17-actions-trigger").scrollIntoViewIfNeeded();
    await frame.locator("#r17-actions-trigger").click();
    await expect(r17Actions).toBeVisible();
    await r17Actions.evaluate((el) =>
      Promise.all(el.getAnimations().map((animation) => animation.finished)),
    );
    await r17Actions.getByRole("button", { name: "Rename service" }).click();
    await expect(frame.locator("#r17-rename")).toBeVisible();
    await page.locator('input[name="el-rows"][value="3"]').check();
    await expect(frame.locator("#r17-rename")).toBeHidden();
    await expect(page.locator("#elements-trace-row")).toContainText(
      "3 visible",
    );

    // Filtering updates the actual visible row count reported in the host trace
    await frame.locator("#filter-services").fill("workers");
    await expect(page.locator("#elements-trace-row")).toContainText(
      "1 visible",
    );
    await frame.locator("#filter-services").fill("");
    await expect(page.locator("#elements-trace-row")).toContainText(
      "3 visible",
    );

    // Scrolling an open popover's anchor out of the root viewport hides it cleanly
    await page.locator('input[name="el-rows"][value="20"]').check();
    await frame.locator("#r1-actions-trigger").scrollIntoViewIfNeeded();
    await frame.locator("#r1-actions-trigger").click();
    await expect(frame.locator("#r1-actions")).toBeVisible();
    await frame.locator("#r1-actions").evaluate(() => window.scrollTo(0, 600));
    await expect(frame.locator("#r1-actions")).toBeHidden();

    expect(errors).toEqual([]);
  });
});
