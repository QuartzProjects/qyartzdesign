import { expect, test, type Page } from "@playwright/test";

import { draftRoutes, journalMode, journalPosts, productionMode, routes, servicePaths, SITE } from "./helpers";

/** Every robots meta tag on the page, joined (a 404 can carry Next's own as well as ours). */
function robotsMeta(page: Page) {
  return page.locator('meta[name="robots"]').evaluateAll((els) => els.map((el) => el.getAttribute("content")).join(", "));
}

test.describe("SEO, sharing and headers", () => {
  test("every page has a unique title, description, canonical and social card", async ({ page }) => {
    const titles = new Set<string>();
    for (const route of routes) {
      await page.goto(route);
      const title = await page.title();
      expect(title, route).toMatch(/Quartz Projects/);
      expect(titles.has(title), `duplicate title ${title}`).toBe(false);
      titles.add(title);
      const desc = await page.locator('meta[name="description"]').getAttribute("content");
      expect(desc?.length ?? 0, `${route} description`).toBeGreaterThan(50);
      await expect(page.locator('meta[property="og:image"]').first(), route).toHaveAttribute("content", /^https?:\/\//);
      await expect(page.locator('meta[name="twitter:card"]'), route).toHaveAttribute("content", "summary_large_image");
      await expect(page.locator("html")).toHaveAttribute("lang", "en-GB");
      if (route !== "/enquire/thank-you") {
        // Canonical and share links name the real site, whatever address served the page.
        const expected = route === "/" ? `${SITE}/` : `${SITE}${route}`;
        const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
        expect(canonical?.replace(/\/$/, ""), route).toBe(expected.replace(/\/$/, ""));
        await expect(page.locator('meta[property="og:url"]'), route).toHaveAttribute("content", canonical!);
      }
      for (const meta of await page.locator('meta[property="og:image"], meta[name="twitter:image"]').all()) {
        expect(await meta.getAttribute("content"), route).toMatch(new RegExp(`^${SITE.replace(/[.]/g, "\\.")}/`));
      }
      expect(await page.locator("head").innerHTML(), route).not.toContain("vercel.app");

      // Only the live site is indexed; drafts and the thank-you page never are.
      const robots = await robotsMeta(page);
      if (!productionMode || route === "/enquire/thank-you" || draftRoutes.includes(route)) {
        expect(robots, route).toContain("noindex");
      } else {
        expect(robots, route).not.toContain("noindex");
      }
    }
  });

  test("a 404 says so in its title and has no canonical link", async ({ page }) => {
    await page.goto("/not-a-page");
    await expect(page).toHaveTitle("Page not found · Quartz Projects");
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    expect(await robotsMeta(page)).toContain("noindex");
  });

  test("a case study describes the project as a creative work by the studio", async ({ page, request }) => {
    await page.goto("/work/hostel-coffee-bar");
    const blocks = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((t) => JSON.parse(t));
    const work = blocks.find((b) => b["@type"] === "CreativeWork");
    expect(work).toMatchObject({
      "@id": `${SITE}/work/hostel-coffee-bar#work`,
      name: "Hostel Coffee Bar",
      url: `${SITE}/work/hostel-coffee-bar`,
      creativeWorkStatus: "3D visualisation",
      creator: { "@id": `${SITE}/#business` },
    });
    expect(work.image).toHaveLength(3);
    // No location or year has been published for it, so neither is claimed.
    expect(work.locationCreated).toBeUndefined();
    expect(work.dateCreated).toBeUndefined();
    const picture = await request.get(new URL(work.image[0].contentUrl).pathname);
    expect(picture.status()).toBe(200);
    expect(blocks.some((b) => b["@type"] === "BreadcrumbList")).toBe(true);
  });

  test("structured data describes the business as a local business", async ({ page, request }) => {
    await page.goto("/studio");
    const blocks = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((t) => JSON.parse(t));
    const business = blocks.find((b) => [b["@type"]].flat().includes("LocalBusiness"));
    expect(business).toBeTruthy();
    expect(business["@id"]).toBe(`${SITE}/#business`);
    expect(business.url).toBe(`${SITE}/`);
    expect(business.telephone).toBe("+44 20 8036 1217");
    expect(business.email).toMatch(/@designbyquartz\.com$/);
    expect(business.address).toMatchObject({ "@type": "PostalAddress", addressLocality: "London", addressCountry: "GB" });
    expect(business.logo.url.startsWith(`${SITE}/`)).toBe(true);
    // The logo is served at the same path on whichever host built it.
    const logo = await request.get(new URL(business.logo.url).pathname);
    expect(logo.status()).toBe(200);
    expect(logo.headers()["content-type"]).toMatch(/image/);
    expect(business.makesOffer.map((o: { itemOffered: { url: string } }) => o.itemOffered.url)).toEqual(
      servicePaths.map((path) => `${SITE}${path}`),
    );
    // sameAs is only present once the client has supplied profile links.
    if (business.sameAs) for (const url of business.sameAs) expect(url).toMatch(/^https:\/\//);
  });

  test("sitemap lists every public page and each one loads", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]!);
    for (const loc of locs) expect(loc.startsWith(`${SITE}/`) || loc === SITE, loc).toBe(true);
    const urls = locs.map((loc) => new URL(loc).pathname.replace(/(.)\/$/, "$1"));
    const listed = routes.filter((r) => r !== "/enquire/thank-you" && !draftRoutes.includes(r));
    expect(urls.toSorted()).toEqual(listed.toSorted());
    for (const path of urls) expect((await request.get(path)).status(), path).toBe(200);
  });

  test("robots.txt welcomes crawlers only on the live site", async ({ request }) => {
    const robots = await (await request.get("/robots.txt")).text();
    if (productionMode) {
      expect(robots).toContain(`Sitemap: ${SITE}/sitemap.xml`);
      expect(robots).toMatch(/Allow: \//);
      expect(robots).toContain("Disallow: /api/");
    } else {
      expect(robots).toMatch(/Disallow: \/\s*$/m);
      expect(robots).not.toContain("Allow:");
      expect(robots).not.toContain("Sitemap:");
    }
  });

  test("outside production every response says noindex, pictures included", async ({ request, page }) => {
    await page.goto("/");
    const picture = await page.locator(".hero__media img").evaluate((img: HTMLImageElement) => new URL(img.currentSrc).pathname + new URL(img.currentSrc).search);
    for (const path of ["/", "/work", picture, "/opengraph-image.jpg"]) {
      const header = (await request.get(path)).headers()["x-robots-tag"];
      if (productionMode) expect(header, path).toBeUndefined();
      else expect(header, path).toBe("noindex, nofollow");
    }
  });

  test("icons and share images are served", async ({ request }) => {
    for (const path of ["/favicon.ico", "/icon.png", "/apple-icon.png", "/opengraph-image.jpg", "/twitter-image.jpg"]) {
      const res = await request.get(path);
      expect(res.status(), path).toBe(200);
      expect(res.headers()["content-type"], path).toMatch(/image/);
    }
  });

  test("security headers are set", async ({ request }) => {
    const res = await request.get("/");
    const h = res.headers();
    expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(h["x-frame-options"]).toBe("DENY");
    expect(h["x-powered-by"]).toBeUndefined();
  });

  test("images are served responsively in modern formats", async ({ page }) => {
    await page.goto("/");
    const lazy = await page.locator(".tile img").first().getAttribute("loading");
    expect(lazy).toBe("lazy");
    const card = page.locator(".tile img").first();
    await card.scrollIntoViewIfNeeded();
    await expect(card).toHaveAttribute("srcset", /w,/);
    const type = await card.evaluate(async (img: HTMLImageElement) => {
      await img.decode();
      const res = await fetch(img.currentSrc, { headers: { Accept: "image/avif,image/webp,*/*" } });
      return res.headers.get("content-type");
    });
    expect(type).toMatch(/avif|webp/);

    // On the portfolio the first tile is the largest thing in view on a phone, so it loads first.
    await page.goto("/work");
    const tiles = page.locator(".tile img");
    await expect(tiles.first()).toHaveAttribute("fetchpriority", "high");
    expect(await tiles.first().getAttribute("loading")).not.toBe("lazy");
    await expect(tiles.nth(1)).toHaveAttribute("loading", "lazy");
  });

  test("the home hero is prebuilt, preloaded and painted at once", async ({ page, request }) => {
    await page.goto("/");
    const hero = page.locator(".hero__media img");
    await expect(hero).toHaveAttribute("fetchpriority", "high");
    await expect(hero).toHaveAttribute("loading", "eager");

    // AVIF first, then WebP, both with the same sizes and widths.
    const sources = page.locator(".hero__media picture source");
    await expect(sources).toHaveCount(2);
    await expect(sources.nth(0)).toHaveAttribute("type", "image/avif");
    await expect(sources.nth(1)).toHaveAttribute("type", "image/webp");
    const avifSet = (await sources.nth(0).getAttribute("srcset"))!;
    expect(avifSet).toMatch(/^\/media\/hero\/hero-[0-9a-f]{10}-480\.avif 480w, /);

    // One preload for the hero, at high priority, matching what the page will pick.
    const preloads = page.locator('head link[rel="preload"][as="image"]');
    const heroPreload = page.locator('head link[rel="preload"][as="image"][type="image/avif"]');
    await expect(heroPreload).toHaveCount(1);
    await expect(heroPreload).toHaveAttribute("fetchpriority", "high");
    await expect(heroPreload).toHaveAttribute("imagesrcset", avifSet);
    await expect(heroPreload).toHaveAttribute("imagesizes", (await sources.nth(0).getAttribute("sizes"))!);
    const preloaded = await preloads.evaluateAll((links) => links.map((l) => l.getAttribute("imagesrcset") ?? l.getAttribute("href")));
    expect(preloaded.filter((href) => href?.includes("hero")), "no second copy of the hero is preloaded").toHaveLength(1);

    // Painted as soon as it arrives: no placeholder, nothing faded in, and it fills its frame.
    const state = await hero.evaluate(async (img: HTMLImageElement) => {
      await img.decode();
      const style = getComputedStyle(img);
      const frame = img.parentElement!.parentElement!.getBoundingClientRect();
      const box = img.getBoundingClientRect();
      return {
        src: new URL(img.currentSrc).pathname,
        background: style.backgroundImage,
        opacity: style.opacity,
        animations: img.getAnimations().length,
        fills: Math.round(box.width) === Math.round(frame.width) && Math.round(box.height) === Math.round(frame.height),
      };
    });
    expect(state.src).toMatch(/^\/media\/hero\/hero-[0-9a-f]{10}-\d+\.avif$/);
    expect(state).toMatchObject({ background: "none", opacity: "1", animations: 0, fills: true });

    const file = await request.get(state.src);
    expect(file.status()).toBe(200);
    expect(file.headers()["content-type"]).toBe("image/avif");
    expect(file.headers()["cache-control"]).toBe("public, max-age=31536000, immutable");
  });

  test("placeholder posts are never built, and the Journal waits for a published post", async ({ page, request }) => {
    if (journalMode) {
      // Only the template test build includes them, as drafts.
      await page.goto("/journal");
      await expect(page.locator(".post-card")).toHaveCount(journalPosts.length);
      return;
    }
    expect((await request.get("/journal")).status()).toBe(404);
    for (const path of journalPosts) expect((await request.get(path)).status(), path).toBe(404);
  });
});
