import { expect, test, type Page } from "@playwright/test";

import { trackErrors } from "./helpers";

/*
 * The portfolio's sector filter (/work?filter=…): the chips are links, the view lives in the
 * address, the count is announced, and old service-named addresses still land somewhere
 * sensible. Without JavaScript the server gives each view (next.config.ts rewrites).
 */

const chips = (page: Page) => page.getByRole("navigation", { name: "Filter projects" });
const chip = (page: Page, name: RegExp) => chips(page).getByRole("link", { name });
const tiles = (page: Page) => page.locator(".tile:visible");
const count = (page: Page) => page.locator(".work-count");
const box = (page: Page) => page.getByRole("dialog", { name: /./ }).and(page.locator(".lightbox"));

test.describe("portfolio filter", () => {
  test("each chip names its sector and how many projects it holds", async ({ page }) => {
    await page.goto("/work");
    const names = await chips(page).getByRole("link").evaluateAll((links) =>
      links.map((a) => a.textContent?.replace(/(\d+),/, " $1 ·").trim()),
    );
    expect(names).toEqual([
      "All 13 · 13 projects",
      "Residential 8 · 8 projects",
      "Retail 2 · 2 projects",
      "Hospitality 2 · 2 projects",
      "Workplace 1 · 1 project",
      "3D visualisation 9 · 9 projects",
    ]);
    await expect(chip(page, /^Retail\s*, 2 projects$/)).toHaveAttribute("href", "/work?filter=retail");
    await expect(chip(page, /^All/)).toHaveAttribute("aria-current", "true");
    await expect(count(page)).toHaveText("13 projects");
    await expect(count(page)).toHaveAttribute("aria-live", "polite");
  });

  test("a chip filters in place, keeps the view in the address, and announces the count", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/work");
    await expect(tiles(page)).toHaveCount(13);

    await chip(page, /^3D/).click();
    await expect(page).toHaveURL(/\/work\?filter=3d-visualisation$/);
    await expect(tiles(page)).toHaveCount(9);
    await expect(chip(page, /^3D/)).toHaveAttribute("aria-current", "true");
    await expect(chip(page, /^All/)).not.toHaveAttribute("aria-current");
    await expect(count(page)).toHaveText("9 projects · 3D visualisation");
    for (const label of await page.locator(".tile:visible .tile__meta").allInnerTexts()) {
      expect(label.toLowerCase()).toContain("3d visualisation");
    }

    await chip(page, /^Workplace/).click();
    await expect(tiles(page)).toHaveCount(1);
    await expect(count(page)).toHaveText("1 project · Workplace");
    await expect(tiles(page).locator(".tile__title")).toHaveText(/Period Office/);

    await chip(page, /^Retail/).click();
    await expect(tiles(page)).toHaveCount(2);

    // A reload keeps the view; the filter replaces the address rather than adding to history.
    await page.reload();
    await expect(tiles(page)).toHaveCount(2);
    await expect(chip(page, /^Retail/)).toHaveAttribute("aria-current", "true");

    await chip(page, /^All/).click();
    await expect(page).toHaveURL(/\/work$/);
    await expect(tiles(page)).toHaveCount(13);
    await expect(count(page)).toHaveText("13 projects");
    expect(errors).toEqual([]);
  });

  test("the box moves only through what the filter shows, and closing keeps the filter", async ({ page }) => {
    await page.goto("/work?filter=hospitality");
    await expect(tiles(page)).toHaveCount(2);
    await tiles(page).first().locator("a").click();
    await expect(box(page)).toBeVisible();
    await expect(box(page).locator(".lightbox__count")).toContainText("02");
    await box(page).getByRole("button", { name: /Next project/ }).click();
    await expect(box(page).getByRole("heading", { level: 2 })).toHaveText("Hostel Corridor Bar");
    await page.keyboard.press("Escape");
    await expect(box(page)).toBeHidden();
    await expect(page).toHaveURL(/\/work\?filter=hospitality$/);
    await expect(tiles(page)).toHaveCount(2);
    await expect(chip(page, /^Hospitality/)).toHaveAttribute("aria-current", "true");
  });

  test("old service-named filters map to today's sectors", async ({ page }) => {
    const cases: [string, RegExp, number][] = [
      ["3d-design", /\/work\?filter=3d-visualisation$/, 9],
      ["interior-design", /\/work\?filter=residential$/, 8],
      ["retail-commercial", /\/work\?filter=retail$/, 2],
      ["commercial-fit-out", /\/work\?filter=retail$/, 2],
      ["residential-build", /\/work\?filter=residential$/, 8],
      // No sector to map to, and anything unknown: everything, at the plain address.
      ["ffe-specification", /\/work$/, 13],
      ["nonsense", /\/work$/, 13],
    ];
    for (const [value, url, shown] of cases) {
      await page.goto(`/work?filter=${value}`);
      await expect(page, value).toHaveURL(url);
      await expect(tiles(page), value).toHaveCount(shown);
    }
  });

  test("service pages link to their sector's projects", async ({ page }) => {
    await page.goto("/retail-commercial");
    await page.locator("#work").getByRole("link", { name: /All projects/ }).click();
    await expect(page).toHaveURL(/\/work\?filter=retail$/);
    await expect(tiles(page)).toHaveCount(2);
  });

  test("ctrl/cmd-click on a chip opens that view in a new tab", async ({ page, context }) => {
    await page.goto("/work");
    const [popup] = await Promise.all([
      context.waitForEvent("page"),
      chip(page, /^Residential/).click({ modifiers: ["ControlOrMeta"] }),
    ]);
    await popup.waitForLoadState();
    await expect(popup).toHaveURL(/\/work\?filter=residential$/);
    await expect(tiles(popup)).toHaveCount(8);
    await expect(page).toHaveURL(/\/work$/);
    await expect(tiles(page)).toHaveCount(13);
  });

  test("on the desktop layout the landscape tiles run wide, but not in a filtered view", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/work");
    const width = (slug: string) =>
      page.locator(`.tile:has([data-lightbox='${slug}'])`).evaluate((el) => el.getBoundingClientRect().width);
    expect(await width("boutique-fit-out")).toBeGreaterThan((await width("period-office")) * 1.9);

    await chip(page, /^Retail/).click();
    await expect(tiles(page)).toHaveCount(2);
    expect(await width("boutique-fit-out")).toBeCloseTo(await width("tech-accessories-store"), 0);
  });

  test("the chips scroll sideways on a phone without widening the page @mobile", async ({ page }) => {
    await page.goto("/work");
    const viewport = page.viewportSize()!.width;
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport);
    const list = page.locator(".work-filters__list");
    expect(await list.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    await chip(page, /^3D/).scrollIntoViewIfNeeded();
    await chip(page, /^3D/).tap();
    await expect(tiles(page)).toHaveCount(9);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport);
  });

  test("without JavaScript the chips still work, old addresses included", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/work");
    await expect(tiles(page)).toHaveCount(13);
    await chip(page, /^Retail/).click();
    await expect(page).toHaveURL(/\/work\?filter=retail$/);
    await expect(tiles(page)).toHaveCount(2);
    await expect(chip(page, /^Retail/)).toHaveAttribute("aria-current", "true");
    await expect(count(page)).toHaveText("2 projects · Retail");

    await page.goto("/work?filter=3d-design");
    await expect(tiles(page)).toHaveCount(9);
    await expect(chip(page, /^3D/)).toHaveAttribute("aria-current", "true");

    await page.goto("/work?filter=nonsense");
    await expect(tiles(page)).toHaveCount(13);
    await context.close();
  });

  test("the router's own requests for a filtered view reach /work, not the prerendered view", async ({ request }) => {
    // A link to /work?filter=… clicked before /work was prefetched makes the router ask for
    // /work's page segment with the filter in the address. Sent to the prerendered view, which
    // has no such segment, it was a 404 and the page came up empty.
    for (const filter of ["retail", "3d-design"]) {
      const res = await request.get(`/work?filter=${filter}&_rsc=test`, {
        headers: { rsc: "1", "next-router-prefetch": "1", "next-router-segment-prefetch": "/work/__PAGE__", "next-url": "/retail-commercial" },
      });
      // (Next redirects the made-up _rsc value to the real one first.)
      expect(res.status(), filter).toBe(200);
      expect(res.headers()["content-type"], filter).toContain("text/x-component");
    }
  });

  test("the prerendered views are not addresses of their own", async ({ request }) => {
    const res = await request.get("/work/filtered/retail", { maxRedirects: 0 });
    expect(res.status()).toBe(308);
    expect(res.headers().location).toBe("/work?filter=retail");

    const html = await (await request.get("/work?filter=retail")).text();
    expect(html).toMatch(/<link rel="canonical" href="[^"]*\/work"/);
  });
});
