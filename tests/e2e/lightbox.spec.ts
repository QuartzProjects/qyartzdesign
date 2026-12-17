import { AxeBuilder } from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { trackErrors } from "./helpers";

const box = (page: Page) => page.getByRole("dialog", { name: /./ }).and(page.locator(".lightbox"));

async function scrollLocked(page: Page) {
  return page.evaluate(() => getComputedStyle(document.documentElement).overflow === "hidden");
}

/** Every visible, focusable control in the box. */
async function controls(page: Page) {
  return page.locator(".lightbox").locator("a[href]:visible, button:visible").all();
}

// The suite runs with reduced motion (the CSS fade); the morph has its own block below.
test.describe("project lightbox", () => {
  test("a work tile opens the project over the page, not a new page", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/");
    const tile = page.locator(".tile__link").first();
    await expect(tile).toHaveAttribute("aria-haspopup", "dialog");
    await tile.click();

    const dialog = box(page);
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("heading", { level: 2, name: "Boutique Fit-Out" })).toBeVisible();
    await expect(page).toHaveURL(/\/work\/boutique-fit-out$/);
    await expect(page).toHaveTitle(/^Boutique Fit-Out · /);
    // Still the home page underneath: no navigation happened.
    await expect(page.locator("#hero-heading")).toHaveCount(1);
    expect(await scrollLocked(page)).toBe(true);
    await expect(dialog.getByRole("button", { name: "Close" })).toBeFocused();
    await expect(dialog.locator(".lightbox__img")).toHaveJSProperty("complete", true);

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/$/);
    await expect(page).toHaveTitle(/Interior design/);
    expect(await scrollLocked(page)).toBe(false);
    await expect(tile).toBeFocused();
    expect(errors).toEqual([]);
  });

  test("the Close button, the dimmed background and the Back button all close it", async ({ page }) => {
    await page.goto("/");
    const dialog = box(page);
    const tile = page.locator(".tile__link").nth(2);

    await tile.click();
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/$/);

    await tile.click();
    await expect(dialog).toBeVisible();
    // The empty corner of the stage, beside the picture.
    const stage = (await page.locator(".lightbox__stage").boundingBox())!;
    await page.mouse.click(stage.x + 10, stage.y + stage.height - 10);
    await expect(dialog).toBeHidden();

    await tile.click();
    await expect(dialog).toBeVisible();
    await page.goBack();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("#hero-heading")).toBeVisible();
  });

  test("arrow keys, buttons and thumbnails move through the pictures and projects", async ({ page }) => {
    await page.goto("/3d-design");
    const dialog = box(page);
    await page.locator(".tile__link[data-lightbox='hostel-coffee-bar']").click();
    await expect(dialog).toBeVisible();
    const current = dialog.locator(".lightbox__thumb[aria-current='true']");
    // The page's hero is this project's cover, so its tile shows (and opens at) the second picture.
    await expect(current).toHaveAccessibleName("Image 2 of 3");

    await page.keyboard.press("ArrowRight");
    await expect(current).toHaveAccessibleName("Image 3 of 3");
    await expect(page).toHaveURL(/\/work\/hostel-coffee-bar$/);

    // Past the last picture, on to the next project in the grid.
    await page.keyboard.press("ArrowRight");
    await expect(dialog.getByRole("heading", { level: 2 })).toHaveText("Hostel Corridor Bar");
    await expect(page).toHaveURL(/\/work\/hostel-corridor-bar$/);
    await expect(page).toHaveTitle(/^Hostel Corridor Bar · /);
    await page.keyboard.press("ArrowLeft");
    await expect(dialog.getByRole("heading", { level: 2 })).toHaveText("Hostel Coffee Bar");
    await expect(current).toHaveAccessibleName("Image 3 of 3");

    await dialog.getByRole("button", { name: "Image 1 of 3" }).click();
    await expect(current).toHaveAccessibleName("Image 1 of 3");
    await dialog.getByRole("button", { name: "Next image" }).click();
    await expect(current).toHaveAccessibleName("Image 2 of 3");

    // The project pager follows the grid's order, and wraps: the 3D page shows three projects.
    await expect(dialog.locator(".lightbox__count")).toContainText("01");
    await dialog.getByRole("button", { name: /Next project/ }).click();
    await expect(dialog.getByRole("heading", { level: 2 })).toHaveText("Hostel Corridor Bar");
    await dialog.getByRole("button", { name: /Previous project/ }).click();
    await dialog.getByRole("button", { name: /Previous project/ }).click();
    await expect(dialog.getByRole("heading", { level: 2 })).toHaveText("Tech Accessories Store");

    // One history entry however far you browse: Back closes the box.
    await page.goBack();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/3d-design$/);
  });

  test("focus stays inside the box", async ({ page }) => {
    await page.goto("/work");
    await page.locator(".tile__link[data-lightbox='hostel-coffee-bar']").click();
    const dialog = box(page);
    await expect(dialog).toBeVisible();
    const count = (await controls(page)).length;
    expect(count).toBeGreaterThan(6);
    for (let i = 0; i < count * 2 + 3; i++) {
      await page.keyboard.press("Tab");
      expect(await page.evaluate(() => !!document.activeElement?.closest(".lightbox"))).toBe(true);
    }
    for (let i = 0; i < count + 2; i++) {
      await page.keyboard.press("Shift+Tab");
      expect(await page.evaluate(() => !!document.activeElement?.closest(".lightbox"))).toBe(true);
    }
  });

  test("has no accessibility violations and every control is a 44px target", async ({ page }) => {
    await page.goto("/work");
    await page.locator(".tile__link[data-lightbox='hostel-coffee-bar']").click();
    await expect(box(page)).toBeVisible();
    // Check the settled box: mid-fade, text is part-transparent and would fail contrast.
    await page.locator(".lightbox").evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)));
    const results = await new AxeBuilder({ page }).include(".lightbox").analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    for (const control of await controls(page)) {
      const size = (await control.boundingBox())!;
      const name = (await control.getAttribute("aria-label")) ?? (await control.innerText());
      expect(size.height, `${name} height`).toBeGreaterThanOrEqual(44);
      expect(size.width, `${name} width`).toBeGreaterThanOrEqual(44);
    }
  });

  test("links inside it go to their pages, and Back returns to the open project", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/");
    const dialog = box(page);
    await page.locator(".tile__link").first().click();
    await expect(dialog).toBeVisible();
    await dialog.getByRole("link", { name: "Start a similar project" }).click();
    await expect(page).toHaveURL(/\/enquire\?type=retail-commercial$/);
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("radio", { name: "Retail & Commercial" })).toBeChecked();
    expect(await scrollLocked(page)).toBe(false);

    await page.goBack();
    await expect(page).toHaveURL(/\/work\/boutique-fit-out$/);
    await expect(dialog).toBeVisible();
    await expect(page.locator("#hero-heading")).toHaveCount(1);
    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(page).toHaveURL(/\/$/);

    // "View the project page" loads the full page in place of the box.
    await page.locator(".tile__link").nth(1).click();
    await dialog.getByRole("link", { name: "View the project page" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tech Accessories Store");
    await expect(dialog).toBeHidden();
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    expect(errors).toEqual([]);
  });

  test("a shared /work link opens the full project page, with every image", async ({ page }) => {
    await page.goto("/work/hostel-coffee-bar");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hostel Coffee Bar");
    await expect(box(page)).toBeHidden();
    await expect(page.locator("article img")).toHaveCount(3);

    // The pictures open the box at that picture; it has no link back to this same page.
    await page.locator(".project-gallery__link").last().click();
    await expect(box(page)).toBeVisible();
    await expect(page.locator(".lightbox__thumb[aria-current='true']")).toHaveAccessibleName("Image 3 of 3");
    await expect(box(page).getByRole("link", { name: "View the project page" })).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(page).toHaveURL(/\/work\/hostel-coffee-bar$/);

    // Reloading while the box is open gives the full page, and Back/Forward don't reopen it.
    await page.goto("/");
    await page.locator(".tile__link").nth(3).click();
    await expect(box(page)).toBeVisible();
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Residential Refurbishment");
    await page.goBack();
    await page.goForward();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Residential Refurbishment");
    await expect(box(page)).toBeHidden();
  });

  test("ctrl/cmd-click still opens the project page in a new tab", async ({ page, context }) => {
    await page.goto("/");
    const [popup] = await Promise.all([
      context.waitForEvent("page"),
      page.locator(".tile__link").first().click({ modifiers: ["ControlOrMeta"] }),
    ]);
    await popup.waitForLoadState();
    await expect(popup).toHaveURL(/\/work\/boutique-fit-out$/);
    await expect(box(page)).toBeHidden();
    await expect(page).toHaveURL(/\/$/);
  });

  test("without JavaScript, tiles are plain links to the project pages", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");
    await page.locator(".tile__link").nth(1).click();
    await expect(page).toHaveURL(/\/work\/tech-accessories-store$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tech Accessories Store");
    await context.close();
  });

  test("swiping the picture moves through the images @mobile", async ({ page }) => {
    await page.goto("/work");
    await page.locator(".tile__link[data-lightbox='hostel-coffee-bar']").click();
    const dialog = box(page);
    await expect(dialog).toBeVisible();
    const current = dialog.locator(".lightbox__thumb[aria-current='true']");
    await expect(current).toHaveAccessibleName("Image 1 of 3");

    const swipe = (from: number, to: number) =>
      page.locator(".lightbox__figure").evaluate(
        (el, [a, b]) => {
          const r = el.getBoundingClientRect();
          const y = r.top + r.height / 2;
          const send = (type: string, x: number) =>
            el.dispatchEvent(
              new PointerEvent(type, { pointerId: 9, pointerType: "touch", isPrimary: true, clientX: x, clientY: y, bubbles: true }),
            );
          send("pointerdown", r.left + r.width * a!);
          for (let i = 1; i <= 6; i++) send("pointermove", r.left + r.width * (a! + ((b! - a!) * i) / 6));
          send("pointerup", r.left + r.width * b!);
        },
        [from, to],
      );

    await swipe(0.8, 0.2);
    await expect(current).toHaveAccessibleName("Image 2 of 3");
    await swipe(0.2, 0.8);
    await expect(current).toHaveAccessibleName("Image 1 of 3");
    // A short drag springs back without changing picture.
    await swipe(0.5, 0.45);
    await expect(current).toHaveAccessibleName("Image 1 of 3");
    await expect(page.locator(".lightbox__figure")).toHaveCSS("transform", "none");

    // The picture fits the screen and the panel follows below it.
    const img = (await dialog.locator(".lightbox__img").boundingBox())!;
    const viewport = page.viewportSize()!;
    expect(img.width).toBeLessThanOrEqual(viewport.width);
    expect(img.height).toBeGreaterThan(200);
    await dialog.getByRole("button", { name: "Close" }).tap();
    await expect(dialog).toBeHidden();
  });
});

test.describe("project lightbox, with motion", () => {
  test.use({ reducedMotion: "no-preference" });

  test("opens with a view transition from the tile and closes back into it", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/");
    const supported = await page.evaluate(() => typeof document.startViewTransition === "function");
    const tile = page.locator(".tile__link").nth(1);
    await tile.scrollIntoViewIfNeeded();

    // Record which move ran and that the tile's picture was the one handed over.
    await page.evaluate(() => {
      const seen: string[] = [];
      (window as unknown as { lbSeen: string[] }).lbSeen = seen;
      // Record each value as it is replaced or removed, so none is missed between callbacks.
      new MutationObserver((records) => {
        for (const r of records) if (r.oldValue) seen.push(r.oldValue);
      }).observe(document.documentElement, { attributes: true, attributeOldValue: true, attributeFilter: ["data-lb-motion"] });
    });

    await tile.click();
    const dialog = box(page);
    await expect(dialog).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(dialog.getByRole("heading", { level: 2 })).toHaveText("Period Office");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/$/);

    // Settled: nothing left named for a transition, focus back on the tile.
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.lbMotion ?? "")).toBe("");
    await expect(page.locator(".tile__link").nth(2)).toBeFocused();
    expect(await page.locator("[style*='view-transition-name']").count()).toBe(0);
    if (supported) {
      const seen = await page.evaluate(() => (window as unknown as { lbSeen: string[] }).lbSeen);
      expect(seen).toEqual(["open", "next", "close"]);
    }
    expect(errors).toEqual([]);
  });

  test("survives rapid open, browse and close", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/work");
    for (let round = 0; round < 3; round++) {
      await page.locator(".tile__link").nth(round).click();
      for (let i = 0; i < 5; i++) await page.keyboard.press("ArrowRight");
      await page.keyboard.press("Escape");
      await expect(box(page)).toBeHidden();
      await expect(page).toHaveURL(/\/work$/);
    }
    expect(await scrollLocked(page)).toBe(false);

    // Quick filter changes interrupt each other's cross-fade; the last one wins.
    const filter = page.getByRole("group", { name: "Filter projects by service" });
    for (const name of [/^3D/, /^Interior/, /^Retail/, /^All/, /^3D/]) await filter.getByRole("button", { name }).click();
    await expect(page.locator(".tile:visible")).toHaveCount(2);
    await expect(page.locator("[data-filtering]")).toHaveCount(0);
    expect(errors).toEqual([]);
  });
});

test.describe("portfolio", () => {
  test("filters by service, keeps the filter in the address, and the box follows it", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/work");
    const tiles = page.locator(".tile:visible");
    await expect(tiles).toHaveCount(6);
    const filter = page.getByRole("group", { name: "Filter projects by service" });
    await expect(filter.getByRole("button", { name: /^All/ })).toHaveAttribute("aria-pressed", "true");

    await filter.getByRole("button", { name: /^3D/ }).click();
    await expect(tiles).toHaveCount(2);
    await expect(page).toHaveURL(/\/work\?filter=3d-design$/);
    await expect(filter.getByRole("button", { name: /^3D/ })).toHaveAttribute("aria-pressed", "true");
    for (const label of await page.locator(".tile:visible .tile__meta").allInnerTexts()) {
      expect(label.toLowerCase()).toContain("3d visualisation");
    }

    // The box moves only through what the filter shows.
    await tiles.first().locator("a").click();
    await expect(box(page).locator(".lightbox__count")).toContainText("02");
    await box(page).getByRole("button", { name: /Next project/ }).click();
    await expect(box(page).getByRole("heading", { level: 2 })).toHaveText("Hostel Corridor Bar");
    await page.keyboard.press("Escape");
    await expect(page).toHaveURL(/\/work\?filter=3d-design$/);

    await filter.getByRole("button", { name: /^Interior/ }).click();
    await expect(tiles).toHaveCount(3);
    await filter.getByRole("button", { name: /^Retail & Commercial/ }).click();
    await expect(tiles).toHaveCount(4);
    await filter.getByRole("button", { name: /^All/ }).click();
    await expect(tiles).toHaveCount(6);
    await expect(page).toHaveURL(/\/work$/);
    expect(errors).toEqual([]);
  });

  test("a filtered link opens filtered; an unknown filter shows everything", async ({ page }) => {
    await page.goto("/work?filter=interior-design");
    await expect(page.locator(".tile:visible")).toHaveCount(3);
    await page.goto("/work?filter=nonsense");
    await expect(page.locator(".tile:visible")).toHaveCount(6);
  });

  test("service pages link to their filtered portfolio", async ({ page }) => {
    await page.goto("/retail-commercial");
    await page.locator("#work").getByRole("link", { name: /All projects/ }).click();
    await expect(page).toHaveURL(/\/work\?filter=retail-commercial$/);
    await expect(page.locator(".tile:visible")).toHaveCount(4);
  });

  test("without JavaScript every project shows and the filter is hidden", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/work");
    await expect(page.locator(".tile:visible")).toHaveCount(6);
    await expect(page.locator(".work-filter")).toBeHidden();
    await context.close();
  });
});
