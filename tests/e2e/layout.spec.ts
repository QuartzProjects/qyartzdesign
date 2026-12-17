import { expect, test } from "@playwright/test";

import { routes, scrollThrough, trackErrors, viewports } from "./helpers";

test.describe("layout holds at every size", () => {
  for (const vp of viewports) {
    test(`all pages at ${vp.width}×${vp.height}`, async ({ page }) => {
      await page.setViewportSize(vp);
      const errors = trackErrors(page);

      for (const route of routes) {
        const res = await page.goto(route, { waitUntil: "networkidle" });
        expect(res?.status(), route).toBe(200);
        await page.evaluate(() => document.fonts.ready);
        await scrollThrough(page);
        // networkidle was already reached on arrival, so waiting for it again returns at once;
        // wait instead for the pictures the scroll set loading (a cold optimiser takes ~1s each).
        await page.waitForFunction(
          () =>
            Array.from(document.images)
              .filter((img) => !img.closest("[hidden], details:not([open]) > :not(summary)"))
              .every((img) => img.complete),
          null,
          { timeout: 20_000 },
        );

        // No sideways scrolling, ever.
        // Measured against the viewport: on a phone, `innerWidth` grows to fit whatever overflows.
        const viewport = page.viewportSize()!.width;
        const overflow = await page.evaluate((vw) => document.documentElement.scrollWidth - vw, viewport);
        expect(overflow, `${route} horizontal overflow`).toBeLessThanOrEqual(0);

        // Nothing pokes out of the viewport (text, images, buttons).
        const offenders = await page.evaluate((viewportWidth) => {
          const vw = Math.min(document.documentElement.clientWidth, viewportWidth);
          return Array.from(document.querySelectorAll<HTMLElement>("main *, header *, footer *"))
            .filter((el) => {
              if (el.closest("[hidden], .honeypot, .skip-link, .visually-hidden")) return false;
              // A sideways scroller (the portfolio's filter chips) clips what it holds.
              for (let a = el.parentElement; a; a = a.parentElement) {
                if (/auto|scroll/.test(getComputedStyle(a).overflowX)) return false;
              }
              const r = el.getBoundingClientRect();
              return r.width > 0 && (r.right > vw + 1 || r.left < -1);
            })
            .slice(0, 5)
            .map((el) => `${el.tagName.toLowerCase()}.${el.className}`);
        }, viewport);
        expect(offenders, `${route} elements outside viewport`).toEqual([]);

        // Exactly one h1, a header and a footer.
        await expect(page.locator("h1"), route).toHaveCount(1);
        await expect(page.locator("header.site-header")).toBeVisible();
        await expect(page.locator("footer.site-footer")).toBeVisible();

        // Every image actually loaded.
        const broken = await page.evaluate(() =>
          Array.from(document.images)
            // Pictures inside a closed disclosure (the Services menu) aren't drawn, so aren't fetched yet.
            .filter((img) => !img.closest("[hidden], details:not([open]) > :not(summary)"))
            .filter((img) => !img.complete || img.naturalWidth === 0)
            .map((img) => img.currentSrc || img.src),
        );
        expect(broken, `${route} broken images`).toEqual([]);

        // Body copy never drops below a readable size. Tracked capitals (field labels at 11.5px,
        // picture tags at 10.5px) read larger than their size, so they may go a little smaller.
        const tiny = await page.evaluate(() =>
          Array.from(document.querySelectorAll<HTMLElement>("main p, main li, main a, main label, main button"))
            .filter((el) => {
              if (el.offsetParent === null) return false;
              const style = getComputedStyle(el);
              const size = parseFloat(style.fontSize);
              const capitals = style.textTransform === "uppercase" && parseFloat(style.letterSpacing) >= size * 0.1;
              return size < (capitals ? 10.5 : 12);
            })
            .map((el) => el.textContent?.trim().slice(0, 40)),
        );
        expect(tiny, `${route} text under 12px`).toEqual([]);
      }

      expect(errors).toEqual([]);
    });
  }

  test("desktop nav and mobile controls swap at the breakpoint", async ({ page }) => {
    await page.goto("/");
    await page.setViewportSize({ width: 900, height: 800 });
    await expect(page.locator(".nav-list--left")).toBeVisible();
    await expect(page.locator(".menu-toggle").first()).toBeHidden();
    await page.setViewportSize({ width: 899, height: 800 });
    await expect(page.locator(".nav-list--left")).toBeHidden();
    await expect(page.getByRole("button", { name: "Menu" })).toBeVisible();
    // On phones the call and consultation links move to the bar at the foot of the screen.
    await expect(page.locator(".nav-list--right")).toBeHidden();
  });

  test("header logo stays centred on the page", async ({ page }) => {
    for (const width of [375, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const box = await page.locator(".site-header__bar .brand").boundingBox();
      expect(Math.abs(box!.x + box!.width / 2 - width / 2), `logo centre at ${width}`).toBeLessThanOrEqual(1);
    }
  });

  test("design measurements at 1440px", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const hero = await page.locator(".hero__media").boundingBox();
    // The wide frame is the window less 4vw a side (57.6px at 1440), up to 1376px; 1376:640.
    expect(Math.round(hero!.width)).toBe(1325);
    expect(Math.round(hero!.height)).toBe(616);
    // The content column is 1280px at 1440: twelve columns with 24px gutters.
    const tiles = page.locator(".editorial-grid .tile__frame");
    await expect(tiles).toHaveCount(4);
    const [a, b, c, d] = await Promise.all([0, 1, 2, 3].map(async (i) => (await tiles.nth(i).boundingBox())!));
    expect([a, b, c, d].map((t) => Math.round(t.x))).toEqual([80, 841, 80, 623]);
    expect([a, b, c, d].map((t) => Math.round(t.width))).toEqual([737, 519, 519, 737]);
    // Landscape 4:3, portrait 4:5; the second drops a step, the fourth sits on the third's foot.
    expect(Math.round(a.height)).toBe(552);
    expect(Math.round(b.height)).toBe(649);
    expect(Math.round(b.y - a.y)).toBe(64);
    expect(Math.round(d.y + d.height)).toBe(Math.round(c.y + c.height));
    const cards = page.locator(".service-card");
    await expect(cards).toHaveCount(4);
    const card = (await cards.first().boundingBox())!;
    expect(Math.round(card.x)).toBe(80);
    expect(Math.round(card.width)).toBe(302);
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bg).toBe("rgb(30, 25, 18)");
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    expect(Math.abs(height - 7543)).toBeLessThanOrEqual(6);
  });
});
