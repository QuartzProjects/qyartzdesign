import { expect, test } from "@playwright/test";

import { draftRoutes, routes } from "./helpers";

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
        await expect(page.locator('link[rel="canonical"]'), route).toHaveAttribute("href", /^https?:\/\//);
      }
    }
  });

  test("structured data describes the business", async ({ page }) => {
    await page.goto("/");
    const json = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
    expect(json["@type"]).toBe("ProfessionalService");
    expect(json.telephone).toBe("+44 20 8036 1217");
  });

  test("sitemap lists every public page and each one loads", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
    const listed = routes.filter((r) => r !== "/enquire/thank-you" && !draftRoutes.includes(r));
    expect(urls.toSorted()).toEqual(listed.toSorted());
    for (const path of urls) expect((await request.get(path)).status(), path).toBe(200);
  });

  test("robots.txt, icons and share images are served", async ({ request }) => {
    expect(await (await request.get("/robots.txt")).text()).toContain("Sitemap:");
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
    const hero = page.locator(".hero__media img");
    await expect(hero).toHaveAttribute("srcset", /w,/);
    await expect(hero).toHaveAttribute("fetchpriority", "high");
    await expect(hero).toHaveAttribute("loading", "eager");
    const lazy = await page.locator(".work-card img").first().getAttribute("loading");
    expect(lazy).toBe("lazy");
    const type = await page.evaluate(async () => {
      const img = document.querySelector<HTMLImageElement>(".hero__media img")!;
      const res = await fetch(img.currentSrc, { headers: { Accept: "image/avif,image/webp,*/*" } });
      return res.headers.get("content-type");
    });
    expect(type).toMatch(/avif|webp/);
  });
});
