import { expect, test } from "@playwright/test";

// Focus and notes belong to the application. Changing the space, theme, or
// inspection lens can change presentation without remounting any of its actions.
test("the same investigation survives width, mode, and lazy #theme-menu atmosphere changes", async ({
  page,
}) => {
  const errors: string[] = [];
  const requestedUrls: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (req) => requestedUrls.push(req.url()));

  await page.goto("/");

  // Lazy Atmosphere contract: env-control.js is not fetched on initial load,
  // and prose token pills are compiled statically at build time (zero runtime data-token).
  await expect(page.locator("#specimen-dark-toggle")).toHaveCount(0);
  await expect(page.locator("color-slider")).toHaveCount(0);
  await expect(page.locator("code[data-token]")).toHaveCount(0);
  expect(await page.locator(".axm-token-pill").count()).toBeGreaterThan(0);
  expect(requestedUrls.some((u) => u.includes("env-control.js"))).toBe(false);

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

  // Stable accessible name + aria-pressed state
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

  // Unified #theme-menu: lazy-loads [data-environment-slot] on first open
  const cardColor = () =>
    page
      .locator("#investigation-card")
      .evaluate((card) => getComputedStyle(card).backgroundColor);
  const themeTrigger = page.locator("button.theme-trigger");
  const themeMenu = page.locator("#theme-menu");
  const lightDefault = await cardColor();

  await themeTrigger.click();
  await expect(themeMenu).toBeVisible();
  await expect(
    themeMenu.locator('input[type="range"][aria-label="Brand hue"]'),
  ).toBeVisible();
  expect(requestedUrls.some((u) => u.includes("env-control.js"))).toBe(true);

  // Switch to Dark via Typebook's native radio (reader.js closes #theme-menu on choice)
  await themeMenu.getByRole("radio", { name: "Dark" }).click();
  await expect(themeMenu).toBeHidden();
  await expect.poll(cardColor).not.toBe(lightDefault);
  const darkViolet = await cardColor();

  // Re-open #theme-menu, verify Lit <axm-theme-popover> + validated hex input, and pick Teal preset
  await themeTrigger.click();
  await expect(themeMenu).toBeVisible();
  await expect(themeMenu.locator("axm-theme-popover")).toHaveCount(1);
  const brandHexInput = themeMenu.locator("#site-brand-hex-input");
  await expect(brandHexInput).toBeVisible();
  await brandHexInput.fill("not-a-color");
  await expect(brandHexInput).toHaveAttribute("aria-invalid", "true");
  await brandHexInput.fill("#22c55e");
  await expect(brandHexInput).toHaveAttribute("aria-invalid", "false");
  await themeMenu.getByRole("button", { name: "Teal" }).click();
  await expect.poll(cardColor).not.toBe(darkViolet);

  // Contrast simulation radios live inside #theme-menu
  const contrastGroup = themeMenu.getByRole("group", { name: "Contrast" });
  await contrastGroup.getByRole("radio", { name: "High contrast" }).click();
  await expect(page.locator("html")).toHaveClass(/hc-simulate/);
  await contrastGroup.getByRole("radio", { name: "Default" }).click();
  await expect(page.locator("html")).not.toHaveClass(/hc-simulate/);

  // Reset stays visible (aria-disabled) and preserves focus on keyboard activation
  const resetBtn = themeMenu.getByRole("button", { name: "Reset" });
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

  // Pointer light-dismiss onto an unobstructed focusable input outside #theme-menu
  // must not steal focus back. Collapse the Brand disclosure and scroll to top so
  // `#width-input` sits hundreds of pixels below `#theme-menu` across OS font metrics.
  await themeMenu.locator("details.theme-channel summary").first().click();
  await page.evaluate(() => window.scrollTo(0, 0));
  const widthInput = page.locator("#width-input");
  await widthInput.click();
  await expect(themeMenu).toBeHidden();
  await expect(widthInput).toBeFocused();

  // Re-open #theme-menu, choose Dark + Teal, then close with Escape
  await themeTrigger.click();
  await expect(themeMenu).toBeVisible();
  await themeMenu.getByRole("radio", { name: "Dark" }).click();
  await expect(themeMenu).toBeHidden();
  await themeTrigger.click();
  await expect(themeMenu).toBeVisible();
  await themeMenu.locator("details.theme-channel summary").first().click();
  await themeMenu.getByRole("button", { name: "Teal" }).click();
  await page.keyboard.press("Escape");
  await expect(themeMenu).toBeHidden();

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

test("manifesto page loads zero shell.js and zero env-control.js", async ({
  page,
}) => {
  const errors: string[] = [];
  const requestedUrls: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (req) => requestedUrls.push(req.url()));

  await page.goto("/manifesto/");
  await expect(
    page.getByRole("heading", { level: 1, name: /Portable Semantics/i }),
  ).toBeVisible();

  // Wait one frame for any deferred module imports inside reader.js
  await page.waitForTimeout(150);
  expect(requestedUrls.some((u) => u.includes("shell.js"))).toBe(false);
  expect(requestedUrls.some((u) => u.includes("env-control.js"))).toBe(false);
  expect(requestedUrls.some((u) => u.includes("home.js"))).toBe(false);
  expect(errors).toEqual([]);
});

test("why page runs 3 balanced proofs (1 per pillar) with deleted duplicates bridging to Interaction Patterns", async ({
  page,
}) => {
  const errors: string[] = [];
  const requestedUrls: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (req) => requestedUrls.push(req.url()));

  await page.goto("/why/");
  expect(requestedUrls.some((u) => u.includes("env-control.js"))).toBe(false);

  // Removed duplicates must not appear on /why/
  await expect(page.locator("color-slider")).toHaveCount(0);
  await expect(page.locator(".swatch-explorer")).toHaveCount(0);
  await expect(page.locator("#dismiss-example")).toHaveCount(0);
  await expect(page.locator("#explore-example")).toHaveCount(0);
  await expect(page.locator("#reorder-example")).toHaveCount(0);

  // 1. Color: Brand panel reveals light-DOM range slider and keeps Solution APCA passing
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

  // 2. Layout: Intrinsic Switcher responds to container width
  const widthSlider = page.locator("#why-layout-width");
  await widthSlider.fill("260");
  await expect(page.locator("#why-outer-switcher")).toHaveAttribute(
    "data-axm-arrangement",
    "column",
  );
  await widthSlider.fill("680");
  await expect(page.locator("#why-outer-switcher")).toHaveAttribute(
    "data-axm-arrangement",
    "row",
  );

  // 3. Interaction 3.1: Solution Alert stays visible at rest; Keyboard Tab reaches Alert on Solution, skips on Problem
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

  // Bridge callout navigates directly to /interaction/patterns/
  const bridge = page
    .locator(".callout-box")
    .getByRole("link", { name: /Interactive Patterns Cookbook/i });
  await expect(bridge).toBeVisible();
  await bridge.click();
  await expect(page).toHaveURL(/\/interaction\/patterns\//);

  expect(errors).toEqual([]);
});

test("architecture page renders package contract and panel-only More overflow with zero env-control.js", async ({
  page,
}) => {
  const errors: string[] = [];
  const requestedUrls: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (req) => requestedUrls.push(req.url()));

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

  expect(requestedUrls.some((u) => u.includes("env-control.js"))).toBe(false);
  expect(errors).toEqual([]);
});
