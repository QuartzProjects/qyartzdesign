import { expect, test } from "@playwright/test";

import { trackErrors } from "./helpers";

test.use({ viewport: { width: 375, height: 812 }, hasTouch: true });

test.describe("mobile menu @mobile", () => {
  test("opens, traps focus, closes with Escape and returns focus", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Menu" });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(page.getByRole("dialog", { name: "Site menu" })).toBeHidden();

    await toggle.click();
    const dialog = page.getByRole("dialog", { name: "Site menu" });
    await expect(dialog).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(dialog.getByRole("button", { name: "Close" })).toBeFocused();

    // Page behind is scroll-locked.
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe("hidden");

    // Focus cycles inside the dialog.
    const focusable = await dialog.locator("a[href], button").count();
    for (let i = 0; i < focusable + 2; i++) {
      await page.keyboard.press("Tab");
      expect(await page.evaluate(() => !!document.activeElement?.closest("#mobile-menu"))).toBe(true);
    }
    await page.keyboard.press("Shift+Tab");
    expect(await page.evaluate(() => !!document.activeElement?.closest("#mobile-menu"))).toBe(true);

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(toggle).toBeFocused();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe("hidden");
    expect(errors).toEqual([]);
  });

  test("every menu link navigates and closes the menu", async ({ page }) => {
    const cases: [string, RegExp, string][] = [
      ["Studio", /\/studio$/, "h1"],
      ["Journal", /\/journal$/, "h1"],
      ["Enquire", /\/enquire$/, "h1"],
      ["Work", /\/#work$/, "#work"],
      ["Interior Design", /\/interior-design$/, "h1"],
      ["3D Design", /\/3d-design$/, "h1"],
    ];
    await page.goto("/studio");
    for (const [label, url, target] of cases) {
      await page.getByRole("button", { name: "Menu" }).tap();
      const dialog = page.getByRole("dialog", { name: "Site menu" });
      await expect(dialog).toBeVisible();
      await dialog.getByRole("link", { name: label, exact: true }).tap();
      await expect(page).toHaveURL(url);
      await expect(dialog).toBeHidden();
      await expect(page.locator(target).first()).toBeInViewport();
      expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe("hidden");
    }
  });

  test("in-page section link works from the homepage itself", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Menu" }).tap();
    await page.getByRole("dialog").getByRole("link", { name: "Work", exact: true }).tap();
    await expect(page.locator("#work")).toBeInViewport();
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(300);
  });

  test("close button and logo work; menu shows contact details", async ({ page }) => {
    await page.goto("/journal");
    await page.getByRole("button", { name: "Menu" }).tap();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("link", { name: "0208 036 1217" })).toHaveAttribute("href", "tel:+442080361217");
    await expect(dialog.getByRole("link", { name: "Journal", exact: true })).toHaveAttribute("aria-current", "page");
    await dialog.getByRole("button", { name: "Close" }).tap();
    await expect(dialog).toBeHidden();

    await page.getByRole("button", { name: "Menu" }).tap();
    await dialog.getByRole("link", { name: "Quartz Projects, home" }).tap();
    await expect(page).toHaveURL(/\/$/);
    await expect(dialog).toBeHidden();
  });

  test("widening the window past the breakpoint drops the menu and the scroll lock", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Menu" }).tap();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.setViewportSize({ width: 1200, height: 800 });
    await expect(page.getByRole("dialog")).toBeHidden();
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe("hidden");
    await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Studio" })).toBeVisible();
  });

  test("browser back closes the menu", async ({ page }) => {
    await page.goto("/");
    await page.goto("/studio");
    await page.getByRole("button", { name: "Menu" }).tap();
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("dialog")).toBeHidden();
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe("hidden");
  });

  test("touch targets are at least 44px tall", async ({ page }) => {
    await page.goto("/");
    for (const loc of [
      page.getByRole("button", { name: "Menu" }),
      page.locator(".header-enquire-compact"),
      page.getByRole("link", { name: "Begin your project" }),
      page.getByRole("link", { name: "Request a consultation" }),
    ]) {
      const box = await loc.boundingBox();
      expect(box!.height).toBeGreaterThanOrEqual(44);
    }
    await page.getByRole("button", { name: "Menu" }).tap();
    const links = page.getByRole("dialog").locator(".mobile-menu__link");
    for (let i = 0; i < (await links.count()); i++) {
      const box = await links.nth(i).boundingBox();
      expect(box!.height).toBeGreaterThanOrEqual(44);
    }
  });
});
