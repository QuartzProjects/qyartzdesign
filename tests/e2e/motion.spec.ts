import { expect, test } from "@playwright/test";

import { scrollThrough } from "./helpers";

test.describe("motion", () => {
  test("with motion allowed, sections fade in as they scroll into view and all end up visible", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const lastCard = page.locator(".work-card").last();
    expect(await lastCard.evaluate((el) => getComputedStyle(el).opacity)).toBe("0");
    await scrollThrough(page);
    await expect.poll(() => lastCard.evaluate((el) => getComputedStyle(el).opacity), { timeout: 4000 }).toBe("1");
    const hidden = await page.$$eval("[data-reveal]", (els) => els.filter((el) => getComputedStyle(el).opacity !== "1").length);
    expect(hidden).toBe(0);
  });

  test("the hero is never hidden or delayed", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    for (const sel of [".hero__title", ".hero__lede", ".hero__media"]) {
      expect(await page.locator(sel).evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
    }
  });

  test("reduced motion: nothing animates or hides", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const states = await page.$$eval("[data-reveal]", (els) =>
      els.map((el) => ({ o: getComputedStyle(el).opacity, t: getComputedStyle(el).transform })),
    );
    for (const s of states) {
      expect(s.o).toBe("1");
      expect(s.t).toBe("none");
    }
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe("auto");
  });

  test("reloading halfway down the page shows content already scrolled past", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/#work");
    await page.waitForTimeout(1200);
    const firstCard = page.locator(".work-card").first();
    await expect.poll(() => firstCard.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
    const services = page.locator(".service").first();
    await expect.poll(() => services.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
  });
});
