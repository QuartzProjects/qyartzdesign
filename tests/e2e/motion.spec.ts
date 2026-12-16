import { expect, test } from "@playwright/test";

import { routes } from "./helpers";

/**
 * The brief rules out scroll-jacking and scroll-driven animation, and asks for
 * the hero to appear with no fade-in. Content must be fully visible on first
 * paint, before and without any scrolling, whatever the motion preference.
 */
test.describe("motion", () => {
  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    test(`content is visible without scrolling (motion: ${reducedMotion})`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion });
      for (const path of routes) {
        await page.goto(path);
        const hidden = await page.$$eval("main *", (els) =>
          els
            // Decorative hover cues (aria-hidden) may start transparent.
            .filter((el) => !el.closest('[aria-hidden="true"]'))
            // Custom radio chips keep the real input transparent over the label.
            .filter((el) => !el.matches(".choice input"))
            .filter((el) => {
              const style = getComputedStyle(el);
              return style.visibility !== "hidden" && style.display !== "none" && Number(style.opacity) < 1;
            })
            .map((el) => el.className || el.tagName),
        );
        expect(hidden, `${path} has see-through elements`).toEqual([]);
      }
    });
  }

  test("nothing is tied to scroll position", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const before = await page.$$eval("[data-reveal], .is-revealed", (els) => els.length);
    expect(before).toBe(0);
    const timelines = await page.evaluate(() =>
      Array.from(document.styleSheets).flatMap((sheet) => {
        try {
          return Array.from(sheet.cssRules)
            .map((rule) => rule.cssText)
            // A set (non-empty) scroll or view timeline would tie animation to scrolling.
            .filter((text) => /(animation-timeline|scroll-timeline|view-timeline)\s*:\s*[^;\s]/.test(text));
        } catch {
          return [];
        }
      }),
    );
    expect(timelines).toEqual([]);
  });

  test("the hero is never hidden or delayed", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    for (const sel of [".hero__title", ".hero__lede", ".hero__media", ".hero__media img"]) {
      const style = await page.locator(sel).evaluate((el) => {
        const s = getComputedStyle(el);
        return { opacity: s.opacity, animation: s.animationName, transition: s.transitionProperty };
      });
      expect(style.opacity, sel).toBe("1");
      expect(style.animation, sel).toBe("none");
    }
  });

  test("reduced motion turns off smooth scrolling", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe("auto");
  });
});
