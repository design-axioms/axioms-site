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

  // Stable accessible name + aria-pressed state (zero Shadow DOM sliders)
  await expect(page.locator("color-slider")).toHaveCount(0);
  await follow.focus();
  await page.keyboard.press("Space");
  await expect(follow).toHaveAttribute("aria-pressed", "true");
  await expect(follow).toBeFocused();

  for (const [width, outer, inner] of [
    [512, "column", "row"],
    [264, "column", "column"],
    [880, "row", "row"],
  ] as const) {
    const rect = (await grip.boundingBox())!;
    const x = rect.x + rect.width / 2,
      y = rect.y + rect.height / 2;
    const delta = width - Number(await grip.inputValue());
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + delta, y);
    await page.mouse.up();
    await expect(grip).toHaveValue(String(width));
    await arrangement(outer, inner);
    await expect(follow).toBeFocused();
  }

  // Native <input type="range"> keyboard stepping works natively
  await grip.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(grip).toHaveValue("872");
  await page.keyboard.press("End");
  await expect(grip).toHaveValue("880");

  await page.getByRole("link", { name: "Open investigation session" }).click();
  const open = page.getByRole("button", { name: "Open investigation notes" });
  await open.click();
  const note = page.getByRole("textbox", { name: "Your working note" });
  await note.fill("Bound the query to this run.");
  await page.keyboard.press("Escape");
  await expect(open).toBeFocused();

  // Live theme: stable-name Dark mode toggle + light-DOM range slider + native radios
  const cardColor = () =>
    page
      .locator("#investigation-card")
      .evaluate((card) => getComputedStyle(card).backgroundColor);
  const darkToggle = page.locator("#specimen-dark-toggle");
  await expect(darkToggle).toHaveText(/Dark mode/);
  await expect(darkToggle).toHaveAttribute("aria-pressed", "false");
  const lightViolet = await cardColor();
  await darkToggle.click();
  await expect(darkToggle).toHaveText(/Dark mode/);
  await expect(darkToggle).toHaveAttribute("aria-pressed", "true");
  await expect.poll(cardColor).not.toBe(lightViolet);
  const darkViolet = await cardColor();

  await page.locator("#site-theme-trigger").click();
  const themePopover = page.locator("#site-theme-popover");
  await expect(
    themePopover.locator('input[type="range"][aria-label="Brand hue"]'),
  ).toHaveCount(1);
  await themePopover.getByRole("button", { name: "Teal" }).click();
  await expect.poll(cardColor).not.toBe(darkViolet);

  // Reset stays visible (aria-disabled) and preserves focus on keyboard activation
  const resetBtn = themePopover.getByRole("button", { name: "Reset" });
  await expect(resetBtn).toHaveAttribute("aria-disabled", "false");
  await resetBtn.focus();
  await page.keyboard.press("Enter");
  await expect(resetBtn).toBeVisible();
  await expect(resetBtn).toHaveAttribute("aria-disabled", "true");
  await expect(resetBtn).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#site-theme-reset-status")).toContainText(
    "already at defaults",
  );

  // Pointer light-dismiss onto another focusable input must not steal focus back
  const widthInput = page.locator("#width-input");
  await widthInput.click();
  await expect(themePopover).toBeHidden();
  await expect(widthInput).toBeFocused();

  // Re-open Theme popover, choose Dark via native radio + Teal, then close with Escape
  await page.locator("#site-theme-trigger").click();
  await themePopover.getByRole("radio", { name: "Dark" }).click();
  await themePopover.getByRole("button", { name: "Teal" }).click();
  await page.keyboard.press("Escape");
  await expect(themePopover).toBeHidden();

  // Inspection lenses (native radios) render without mutating or remounting atoms
  const lensGroup = page.getByRole("group", { name: "Inspection lens" });
  await lensGroup.getByRole("radio", { name: "Structure" }).click();
  await expect(page.locator("#lens-legend")).toBeVisible();
  await lensGroup.getByRole("radio", { name: "Focus" }).click();
  await lensGroup.getByRole("radio", { name: "Agent" }).click();
  await expect(page.locator("#tree-drawer")).toBeVisible();
  await lensGroup.getByRole("radio", { name: "As seen" }).click();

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

  // Forced Colors emulation keeps controls visible without script errors
  await page.emulateMedia({ forcedColors: "active" });
  await expect(follow).toBeVisible();
  await page.emulateMedia({ forcedColors: "none" });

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
  await grip.focus();
  await page.keyboard.press("End");
  await arrangement("row", "row");
  expect(errors).toEqual([]);
});

test("why page interactive proofs exercise Color, Layout, and Interaction seams", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/why/");

  // 1. Color: Brand panel reveals light-DOM range slider and keeps Solution APCA passing
  await expect(page.locator("color-slider")).toHaveCount(0);
  await expect(page.locator("#axm-apca-badge")).not.toHaveAttribute(
    "aria-live",
  );
  await page
    .getByRole("group", { name: "Surface beneath the card" })
    .getByRole("radio", { name: "Brand panel" })
    .click();
  await expect(page.locator("#why-brand-slider-wrap")).toBeVisible();
  await expect(page.locator("#why-brand-hue-slider")).toHaveAttribute(
    "type",
    "range",
  );
  await expect(page.locator("#why-brand-hue-slider")).toHaveAttribute(
    "aria-label",
    "Brand hue",
  );
  await expect(page.locator("#axm-apca-badge")).toHaveClass(/apca-met/);

  // Swatch Explorer updates chips in place without dropping keyboard focus
  const swatchChip = page.locator("#swatch-bg-strip .swatch-chip").nth(2);
  await swatchChip.focus();
  await page.keyboard.press("Enter");
  await expect(swatchChip).toHaveAttribute("aria-pressed", "true");
  await expect(swatchChip).toBeFocused();

  // 3.1 Modalities: Solution Alert stays visible at rest (never hover-hidden);
  // Keyboard Tab / Shift+Tab rocker reaches Alert on Solution, skips on Problem.
  await expect(page.locator("#mod-sol-alert")).toHaveCSS("opacity", "1");
  await page
    .getByRole("group", { name: "Try this card as" })
    .getByRole("radio", { name: "Keyboard" })
    .click();
  await page.locator("#mod-tab-next").click();
  await page.locator("#mod-tab-next").click();
  await page.locator("#mod-tab-next").click();
  await expect(page.locator("#mod-prob-badge")).toContainText("Alert skipped");
  await expect(page.locator("#mod-sol-badge")).toContainText("Alert reached");
  await page.locator("#mod-tab-prev").click();
  await expect(page.locator("#mod-sol-badge")).toContainText("Stop 3/4");

  // 3.2 Dismiss: IME keeps draft on Solution; Xbox B closes native dialog only
  const dismissGroup = page.getByRole("group", { name: "Dismissal scenario" });
  await dismissGroup.getByRole("radio", { name: /IME/ }).click();
  await page.locator("#dismiss-esc-btn").click();
  await expect(page.locator("#dis-prob-badge")).toContainText("draft lost");
  await expect(page.locator("#dis-sol-badge")).toContainText("draft kept");
  await dismissGroup.getByRole("radio", { name: /Android Back/ }).click();
  await page.locator('[data-close-channel="Xbox B"]').click();
  await expect(page.locator("#dis-prob-badge")).toContainText("Xbox B ignored");
  await expect(page.locator("#dis-sol-badge")).toContainText(
    "Dismissed via Xbox B",
  );

  // 3.3 Explore: Keyboard and Controller tabs step focus without committing Solution
  const exploreGroup = page.getByRole("group", { name: "Browsing modality" });
  await exploreGroup.getByRole("radio", { name: "Keyboard" }).click();
  await page.locator("#explore-tab-next").click();
  await expect(page.locator("#exp-prob-active")).toHaveText("Active: Staging");
  await expect(page.locator("#exp-sol-active")).toHaveText(
    "Active: Production",
  );
  await exploreGroup.getByRole("radio", { name: /Controller/ }).click();
  await page.locator("#explore-step-btn").click();
  await page.locator("#explore-commit-btn").click();
  await expect(page.locator("#exp-sol-active")).toHaveText("Active: Staging");

  // 3.4 Boundary reorder: naive drops focus naturally; Solution moves neighbour
  // and keeps the activated button focusable via aria-disabled="true"
  await page
    .getByRole("group", { name: "Focus continuity scenario" })
    .getByRole("radio", { name: "Button disables at list boundary" })
    .click();
  const naiveUpBtn = page
    .locator("#naive-reorder-list [data-naive-item]")
    .nth(1)
    .locator("[data-naive-up]");
  await naiveUpBtn.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#bnd-prob-badge")).toHaveText(
    "Focus dropped to body",
  );

  const solUpBtn = page.getByRole("button", {
    name: "Move Up: Verify index scan",
    exact: true,
  });
  await solUpBtn.focus();
  await page.keyboard.press("Enter");
  await expect(solUpBtn).toHaveAttribute("aria-disabled", "true");
  await expect(solUpBtn).toBeFocused();
  await expect(page.locator("#reorder-audit-badge")).toContainText(
    "Focus kept",
  );
  // Pressing again at boundary stays focused and announces boundary no-op
  await page.keyboard.press("Enter");
  await expect(solUpBtn).toBeFocused();
  await expect(page.locator("#why-reorder-status")).toContainText(
    "already first",
  );

  expect(errors).toEqual([]);
});

test("architecture page renders package contract and panel-only More overflow cleanly", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/architecture/");

  const panel = page.locator("#arch-side-panel");
  await expect(panel).toHaveAttribute("aria-label", "Overflow sections");
  await expect(panel).toHaveAttribute("popover", "auto");

  // Default 290px width overflows at least "Interaction" into the native popover panel
  const moreBtn = page.locator("#arch-more-trigger");
  await expect(moreBtn).toBeVisible();
  await moreBtn.click();
  await expect(panel).toBeVisible();

  const interactionBtn = panel.getByRole("button", { name: "Interaction" });
  await expect(interactionBtn).toBeVisible();
  await interactionBtn.click();
  await expect(panel).toBeHidden();
  await expect(
    page.locator("#arch-more-row").getByRole("button", { name: "Interaction" }),
  ).toHaveAttribute("aria-pressed", "true");

  // Re-open More and dismiss with Escape
  await moreBtn.focus();
  await page.keyboard.press("Enter");
  await expect(panel).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  expect(errors).toEqual([]);
});
