import { expect, test, type Page } from "@playwright/test";

import { journalMode, journalPosts, trackErrors } from "./helpers";

type ArticleLd = {
  "@type": string;
  headline: string;
  description: string;
  image: string[];
  datePublished: string;
  dateModified: string;
  author: { name: string };
  wordCount: number;
  timeRequired: string;
};

async function article(page: Page): Promise<ArticleLd> {
  for (const script of await page.locator('script[type="application/ld+json"]').allTextContents()) {
    const data = JSON.parse(script) as { "@graph"?: ArticleLd[] };
    const found = data["@graph"]?.find((node) => node["@type"] === "Article");
    if (found) return found;
  }
  throw new Error("no Article structured data");
}

test.describe("journal while no post is published", () => {
  test.skip(journalMode, "the template build includes the placeholder posts");

  test("is a 404 and is linked from nowhere", async ({ page, request }) => {
    expect((await request.get("/journal")).status()).toBe(404);
    for (const path of journalPosts) expect((await request.get(path)).status(), path).toBe(404);
    expect(await (await request.get("/sitemap.xml")).text()).not.toContain("/journal");

    for (const path of ["/", "/work", "/studio", "/enquire"]) {
      await page.goto(path);
      await expect(page.locator('a[href^="/journal"]'), path).toHaveCount(0);
    }
  });

  test("is not in the phone menu @mobile", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Menu" }).tap();
    const dialog = page.getByRole("dialog", { name: "Site menu" });
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('a[href^="/journal"]')).toHaveCount(0);
  });
});

/** The article template, tested against the placeholder posts: `npm run test:e2e:journal`. */
test.describe("journal articles", () => {
  test.skip(!journalMode, "run with npm run test:e2e:journal");

  test("lists the posts newest first with date, reading time and a draft label", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/journal");
    const cards = page.locator(".post-card");
    await expect(cards).toHaveCount(journalPosts.length);
    const links = await cards.locator(".post-card__link").evaluateAll((els) => els.map((a) => new URL((a as HTMLAnchorElement).href).pathname));
    expect(links).toEqual(journalPosts);

    const dates = await cards.locator("time").evaluateAll((els) => els.map((t) => t.getAttribute("datetime")!));
    expect(dates).toEqual(dates.toSorted().toReversed());
    for (const meta of await cards.locator(".post-card__meta").allInnerTexts()) {
      expect(meta).toMatch(/^\d{1,2} [A-Z]+ \d{4} · \d+ MIN READ/);
      expect(meta).toContain("DRAFT");
    }

    // The whole card opens the post, not just the title.
    const excerpt = cards.nth(1).locator(".post-card__excerpt");
    await excerpt.scrollIntoViewIfNeeded();
    const box = (await excerpt.boundingBox())!;
    await page.mouse.click(box.x + 20, box.y + box.height / 2);
    await expect(page).toHaveURL(journalPosts[1]!);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Updating a London period home without losing its character");
    expect(errors).toEqual([]);
  });

  for (const path of journalPosts) {
    test(`${path} is a complete article`, async ({ page }) => {
      const errors = trackErrors(page);
      await page.goto(path);
      const heading = (await page.getByRole("heading", { level: 1 }).innerText()).trim();

      // 800–1,200 words, and the reading time follows from them.
      const ld = await article(page);
      expect(ld.headline).toBe(heading);
      expect(ld.wordCount).toBeGreaterThanOrEqual(800);
      expect(ld.wordCount).toBeLessThanOrEqual(1200);
      const minutes = Math.max(1, Math.round(ld.wordCount / 225));
      expect(ld.timeRequired).toBe(`PT${minutes}M`);
      await expect(page.locator(".post__meta")).toContainText(`${minutes} min read`);
      const rendered = (await page.locator(".post__body").innerText()).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
      expect(Math.abs(rendered - ld.wordCount), "rendered words vs counted words").toBeLessThan(ld.wordCount * 0.15);

      // Article schema with absolute image, dates and an author.
      expect(ld.description.length).toBeGreaterThan(80);
      expect(ld.image[0]).toMatch(/^https?:\/\/.+\.(jpe?g|png|webp|avif)$/);
      expect(ld.datePublished).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(ld.dateModified >= ld.datePublished).toBe(true);
      expect(ld.author.name).toBe("Quartz Projects");
      await expect(page.locator("time").first()).toHaveAttribute("datetime", ld.datePublished);

      // Social card is an article with the cover image.
      await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "article");
      await expect(page.locator('meta[property="article:published_time"]')).toHaveAttribute("content", ld.datePublished);
      await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute("content", ld.image[0]!);

      // Drafts are labelled and kept out of search.
      await expect(page.locator(".post__draft")).toContainText("Draft for review");
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);

      // The cover is the first thing to load, at full quality.
      const cover = page.locator(".post__cover img");
      await expect(cover).toHaveAttribute("fetchpriority", "high");
      await expect(cover).not.toHaveAttribute("loading", "lazy");
      await expect(cover).toHaveJSProperty("complete", true);
      expect((await cover.getAttribute("alt"))!.length).toBeGreaterThan(20);

      // Every link in the text leads somewhere real.
      for (const href of await page.locator(".post__body a").evaluateAll((els) => els.map((a) => a.getAttribute("href")!))) {
        expect(href, "post links stay on the site").toMatch(/^\//);
        expect((await page.request.get(href)).status(), href).toBe(200);
      }
      expect(errors).toEqual([]);
    });
  }

  test("older and newer links walk through every post", async ({ page }) => {
    await page.goto(journalPosts[0]!);
    const pager = page.getByRole("navigation", { name: "More from the journal" });
    await expect(pager.getByRole("link", { name: /Newer/ })).toHaveCount(0);
    for (const path of journalPosts.slice(1)) {
      await pager.getByRole("link", { name: /Older/ }).click();
      await expect(page).toHaveURL(path);
    }
    await expect(pager.getByRole("link", { name: /Older/ })).toHaveCount(0);
    for (const path of journalPosts.toReversed().slice(1)) {
      await pager.getByRole("link", { name: /Newer/ }).click();
      await expect(page).toHaveURL(path);
    }
    await expect(page.locator('link[rel="prev"], a[rel="prev"]')).toHaveCount(1);
  });

  test("the closing call to action asks about the post's service", async ({ page }) => {
    await page.goto(journalPosts[2]!);
    await page.getByRole("link", { name: "Start a conversation" }).click();
    await expect(page).toHaveURL(/\/enquire\?type=retail-commercial$/);
    await expect(page.getByRole("radio", { name: "Retail & Commercial" })).toBeChecked();
  });

  test("drafts stay out of the sitemap", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    for (const path of journalPosts) expect(xml).not.toContain(path);
  });

  test("the article is a 720px column at 19px, with pull quotes", async ({ page }) => {
    await page.goto("/journal/see-it-before-you-build-it");
    const body = page.locator(".post__body");
    expect((await body.boundingBox())!.width).toBe(720);
    expect(await body.locator("p").nth(1).evaluate((p) => getComputedStyle(p).fontSize)).toBe("19px");
    const quote = body.locator("blockquote");
    await expect(quote).toHaveCount(1);
    await expect(quote).toContainText("Changing the colour of a joinery finish");
    const size = await quote.evaluate((q) => parseFloat(getComputedStyle(q).fontSize));
    expect(size).toBeGreaterThan(26);
  });

  test("an unknown post is a 404", async ({ request }) => {
    expect((await request.get("/journal/not-a-post")).status()).toBe(404);
  });

  test("reads well on a phone @mobile", async ({ page }) => {
    await page.goto(journalPosts[1]!);
    const width = page.viewportSize()!.width;
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const body = (await page.locator(".post__body").boundingBox())!;
    expect(body.x).toBeGreaterThanOrEqual(16);
    expect(body.x + body.width).toBeLessThanOrEqual(width - 16);
    const size = await page.locator(".post__body p").nth(1).evaluate((p) => parseFloat(getComputedStyle(p).fontSize));
    expect(size).toBeGreaterThanOrEqual(16);
  });
});
