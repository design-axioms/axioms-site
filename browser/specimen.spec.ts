import { expect, test } from "@playwright/test";

// Focus and notes belong to the application. Changing the space, theme, or
// inspection lens can change presentation without remounting any of its actions.
test("the same investigation survives width, mode, and atmosphere changes", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  const groups = page.locator('[data-axm="Switcher"]');
  const follow = page.getByRole("button", { name: "Follow investigation" });
  const grip = page.getByRole("slider", { name: "Investigation card width" });
  const arrangement = async (outer: string, inner: string) => {
    await expect(groups.nth(0)).toHaveCSS("flex-direction", outer);
    await expect(groups.nth(1)).toHaveCSS("flex-direction", inner);
  };
  const atoms = page.locator("[data-axm-atom]");
  const original = await atoms.elementHandles();
  await arrangement("row", "row");

  // Pillar 3 I2: stable accessible name + aria-pressed state
  await follow.focus();
  await page.keyboard.press("Space");
  await expect(follow).toHaveAttribute("aria-pressed", "true");
  await expect(follow).toBeFocused();

  for (const [width, outer, inner] of [
    [510, "column", "row"],
    [265, "column", "column"],
    [880, "row", "row"],
  ] as const) {
    const rect = (await grip.boundingBox())!;
    const x = rect.x + rect.width / 2,
      y = rect.y + rect.height / 2;
    const delta = width - Number(await grip.getAttribute("aria-valuenow"));
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + delta, y);
    await page.mouse.up();
    await expect(grip).toHaveAttribute("aria-valuenow", String(width));
    await arrangement(outer, inner);
    await expect(follow).toBeFocused();
  }

  await page.getByRole("link", { name: "Open investigation session" }).click();
  const open = page.getByRole("button", { name: "Open investigation notes" });
  await open.click();
  const note = page.getByRole("textbox", { name: "Your working note" });
  await note.fill("Bound the query to this run.");
  await page.keyboard.press("Escape");
  await expect(open).toBeFocused();

  // Live theme: Light -> Dark toggle and Brand preset (Teal) inside Theme popover
  const cardColor = () =>
    page
      .locator("#investigation-card")
      .evaluate((card) => getComputedStyle(card).backgroundColor);
  const darkToggle = page.locator("#specimen-dark-toggle");
  const lightViolet = await cardColor();
  await darkToggle.click();
  await expect.poll(cardColor).not.toBe(lightViolet);
  const darkViolet = await cardColor();

  await page.locator("#site-theme-trigger").click();
  await page
    .locator("#site-theme-popover")
    .getByRole("button", { name: "Teal" })
    .click();
  await expect.poll(cardColor).not.toBe(darkViolet);
  await page.keyboard.press("Escape");

  // Inspection lenses render without mutating or remounting atoms
  await page.locator('[data-inspect="structure"]').click();
  await expect(page.locator("#lens-legend")).toBeVisible();
  await page.locator('[data-inspect="focus"]').click();
  await page.locator('[data-inspect="tree"]').click();
  await expect(page.locator("#tree-drawer")).toBeVisible();
  await page.locator('[data-inspect="normal"]').click();

  await expect(follow).toBeVisible();
  for (const [i, node] of original.entries()) {
    expect(
      await atoms
        .nth(i)
        .evaluate((current, before) => current === before, node),
    ).toBe(true);
  }

  await open.click();
  await expect(note).toHaveValue("Bound the query to this run.");
  await page.getByRole("button", { name: "Done" }).click();
  await expect(open).toBeFocused();
  await open.click();
  await page.goBack();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "Open investigation session" }),
  ).toBeFocused();

  await page.setViewportSize({ width: 320, height: 800 });
  await arrangement("column", "column");
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
  await page.setViewportSize({ width: 1280, height: 900 });
  await grip.press("End");
  await arrangement("row", "row");
  expect(errors).toEqual([]);
});

test("why page interactive proofs exercise Color, Layout, and Interaction seams", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/why/");

  // 1. Color: Brand panel reveals hue slider and keeps Solution APCA passing
  await page.locator('[data-color-surface="tinted"]').click();
  await expect(page.locator("#why-brand-slider-wrap")).toBeVisible();
  await expect(page.locator("#axm-apca-badge")).toHaveClass(/apca-met/);

  // 3.1 Modalities: Keyboard Tab / Shift+Tab rocker reaches Alert on Solution, skips on Problem
  await page.locator('[data-modality="keyboard"]').click();
  await page.locator("#mod-tab-next").click();
  await page.locator("#mod-tab-next").click();
  await page.locator("#mod-tab-next").click();
  await expect(page.locator("#mod-prob-badge")).toContainText("Alert skipped");
  await expect(page.locator("#mod-sol-badge")).toContainText("Alert reached");
  await page.locator("#mod-tab-prev").click();
  await expect(page.locator("#mod-sol-badge")).toContainText("Stop 3/4");

  // 3.2 Dismiss: IME keeps draft on Solution; Xbox B closes native dialog only
  await page.locator('[data-dismiss-mode="ime"]').click();
  await page.locator("#dismiss-esc-btn").click();
  await expect(page.locator("#dis-prob-badge")).toContainText("draft lost");
  await expect(page.locator("#dis-sol-badge")).toContainText("draft kept");
  await page.locator('[data-dismiss-mode="platform"]').click();
  await page.locator('[data-close-channel="Xbox B"]').click();
  await expect(page.locator("#dis-prob-badge")).toContainText("Xbox B ignored");
  await expect(page.locator("#dis-sol-badge")).toContainText(
    "Dismissed via Xbox B",
  );

  // 3.3 Explore: Keyboard and Controller tabs step focus without committing Solution
  await page.locator('[data-explore-mode="keyboard"]').click();
  await page.locator("#explore-tab-next").click();
  await expect(page.locator("#exp-prob-active")).toHaveText("Active: Staging");
  await expect(page.locator("#exp-sol-active")).toHaveText(
    "Active: Production",
  );
  await page.locator('[data-explore-mode="controller"]').click();
  await page.locator("#explore-step-btn").click();
  await page.locator("#explore-commit-btn").click();
  await expect(page.locator("#exp-sol-active")).toHaveText("Active: Staging");

  // 3.4 Boundary reorder: installReorder preserves focus on Move Down
  await page.locator('[data-focus-scene="boundary"]').click();
  await page
    .locator("#why-reorder-list [data-reorder-item]")
    .nth(1)
    .locator("[data-reorder-up]")
    .click();
  await expect(page.locator("#reorder-audit-badge")).toHaveText(
    "Focus -> Move Down",
  );

  expect(errors).toEqual([]);
});

test("architecture page renders package contract and overflow seam cleanly", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/architecture/");

  const moreBtn = page
    .locator("#parking-seam-mount")
    .getByRole("button", { name: "More" });
  await moreBtn.click();
  await expect(page.locator("#arch-side-picker")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#arch-side-picker")).toBeHidden();
  expect(errors).toEqual([]);
});
