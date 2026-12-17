import { expect, test } from "@playwright/test";

import { servicePaths, trackErrors } from "./helpers";

const expected: Record<string, { h1: RegExp; type: string; title: RegExp; keyword: RegExp }> = {
  "/interior-design": { h1: /lived/, type: "interior-design", title: /Interior Design/, keyword: /interior design/i },
  "/retail-commercial": { h1: /perform/, type: "retail-commercial", title: /Shop Design/, keyword: /shop design/i },
  "/3d-design": { h1: /photoreal 3D/, type: "3d-design", title: /3D/, keyword: /3D/ },
  "/ffe-specification": { h1: /fitting/, type: "ffe-specification", title: /FF&E/, keyword: /furniture/i },
  "/residential-build": { h1: /built/, type: "residential-build", title: /Extensions/, keyword: /extensions/i },
  "/commercial-fit-out": { h1: /opening/, type: "commercial-fit-out", title: /Fit-Out/, keyword: /fit-out/i },
};

type JsonLdNode = { "@type": string; [key: string]: unknown };

async function structuredData(page: import("@playwright/test").Page): Promise<JsonLdNode[]> {
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  return blocks.flatMap((text) => {
    const json = JSON.parse(text);
    return json["@graph"] ?? [json];
  });
}

test.describe("service pages", () => {
  for (const path of servicePaths) {
    test(`${path} has every section, its own metadata and Service schema`, async ({ page }) => {
      const errors = trackErrors(page);
      const want = expected[path]!;
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);

      await expect(page.getByRole("heading", { level: 1 })).toContainText(want.h1);
      await expect(page).toHaveTitle(want.title);
      const description = await page.locator('meta[name="description"]').getAttribute("content");
      expect(description).toMatch(want.keyword);
      expect(description!.length).toBeLessThanOrEqual(170);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`${path}$`));

      // Hero image is fetched first and never lazy.
      const hero = page.locator(".service-hero__media img").first();
      await expect(hero).toHaveAttribute("fetchpriority", "high");
      expect(await hero.getAttribute("loading")).not.toBe("lazy");

      // Who it's for, what's included, the process, 2–3 projects, FAQ and a call to action.
      await expect(page.locator(".audience__item")).toHaveCount(3);
      await expect(page.locator(".included__item")).toHaveCount(6);
      await expect(page.locator(".cream-band .process-steps__step")).toHaveCount(5);
      const tiles = await page.locator("section:has(#work-heading) .tile").count();
      expect(tiles).toBeGreaterThanOrEqual(2);
      expect(tiles).toBeLessThanOrEqual(3);
      const faqs = page.locator(".faq__item");
      expect(await faqs.count()).toBeGreaterThanOrEqual(4);
      await expect(faqs.first()).toHaveAttribute("open", "");
      await expect(page.locator(".consult-band .button--solid")).toHaveAttribute("href", `/enquire?type=${want.type}`);
      await expect(page.locator(".service-hero").getByRole("link", { name: "Book a consultation" })).toHaveAttribute(
        "href",
        `/enquire?type=${want.type}`,
      );
      // No guide price is shown until one is set.
      await expect(page.locator(".from-price")).toHaveCount(0);

      const nodes = await structuredData(page);
      const service = nodes.find((n) => n["@type"] === "Service")!;
      expect(service.name).toBeTruthy();
      expect(service.url).toMatch(new RegExp(`${path}$`));
      expect((service.provider as { "@id": string })["@id"]).toMatch(/#business$/);
      const faq = nodes.find((n) => n["@type"] === "FAQPage")!;
      expect((faq.mainEntity as unknown[]).length).toBe(await faqs.count());
      expect(nodes.some((n) => n["@type"] === "BreadcrumbList")).toBe(true);

      expect(errors).toEqual([]);
    });
  }

  test("titles and descriptions are unique across the service pages", async ({ page }) => {
    const seen = new Set<string>();
    for (const path of servicePaths) {
      await page.goto(path);
      const title = await page.title();
      const description = (await page.locator('meta[name="description"]').getAttribute("content"))!;
      expect(seen.has(title)).toBe(false);
      expect(seen.has(description)).toBe(false);
      seen.add(title).add(description);
    }
  });

  test("FAQ answers open and close by mouse and keyboard", async ({ page }) => {
    await page.goto("/interior-design");
    // The first answer starts open; the rest start closed.
    await expect(page.locator(".faq__item").first().locator(".faq__answer")).toBeVisible();
    const second = page.locator(".faq__item").nth(1);
    const question = second.locator("summary");
    const answer = second.locator(".faq__answer");
    await expect(answer).toBeHidden();
    await question.click();
    await expect(answer).toBeVisible();
    await question.click();
    await expect(answer).toBeHidden();
    await question.focus();
    await page.keyboard.press("Enter");
    await expect(answer).toBeVisible();
    // Several answers can be open at once.
    await page.locator(".faq__item").nth(2).locator("summary").click();
    await expect(answer).toBeVisible();
    const box = await question.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
  });

  test("home page service cards link to their pages, across the whole card", async ({ page }) => {
    // Three Design services, then Build as one card that leads to that group of the hub.
    const paths = ["/interior-design", "/retail-commercial", "/3d-design", "/services#build"];
    await page.goto("/");
    const cards = page.locator(".service-card");
    await expect(cards).toHaveCount(paths.length);
    for (const [i, path] of paths.entries()) {
      await page.goto("/");
      const card = page.locator(".service-card").nth(i);
      await expect(card.getByRole("link")).toHaveAttribute("href", path);
      // Click on the picture, not the title: the whole card is the target. The
      // stretched link sits over it, so click by position the way a person would.
      await card.scrollIntoViewIfNeeded();
      const box = (await card.locator(".service-card__frame").boundingBox())!;
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await expect(page).toHaveURL(new RegExp(`${path}$`));
    }
  });

  test("Services menu: opens, lists the pages, closes on Escape and outside click", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/studio");
    const nav = page.getByRole("navigation", { name: "Main" });
    const toggle = nav.locator("summary", { hasText: "Services" });
    const panel = nav.locator("#services-menu");
    await expect(panel).toBeHidden();

    await toggle.click();
    await expect(panel).toBeVisible();
    // Every service, then "All services" and the consultation link beside the picture.
    await expect(panel.locator(".mega__link")).toHaveCount(servicePaths.length);
    await expect(panel.getByRole("link")).toHaveCount(servicePaths.length + 2);
    for (const link of await panel.getByRole("link").all()) {
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }

    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expect(toggle).toBeFocused();

    // Keyboard: Enter opens it, Tab moves into the links.
    await page.keyboard.press("Enter");
    await expect(panel).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(panel.getByRole("link").first()).toBeFocused();

    // Anywhere outside: the margin beside the page, below the panel.
    await page.mouse.click(8, 890);
    await expect(panel).toBeHidden();

    await toggle.click();
    await panel.getByRole("link", { name: /3D Design/ }).click();
    await expect(page).toHaveURL(/\/3d-design$/);
    await expect(panel).toBeHidden();
    await expect(toggle).toHaveClass(/is-current/);
    await toggle.click();
    await expect(panel.getByRole("link", { name: /3D Design/ })).toHaveAttribute("aria-current", "page");
    expect(errors).toEqual([]);
  });

  test("Services menu works without JavaScript", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");
    await page.locator("summary", { hasText: "Services" }).click();
    await page.locator("#services-menu").getByRole("link", { name: /Interior Design/ }).click();
    await expect(page).toHaveURL(/\/interior-design$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("lived");
    await context.close();
  });

  test("mobile menu lists every service page, under Design and Build @mobile", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Menu" }).click();
    const dialog = page.getByRole("dialog", { name: "Site menu" });
    const design = dialog.getByRole("list", { name: "Design" });
    const build = dialog.getByRole("list", { name: "Build" });
    const counts = [await design.getByRole("link").count(), await build.getByRole("link").count()];
    expect(counts[0] + counts[1]).toBe(servicePaths.length);
    expect(counts.every((n) => n > 0)).toBe(true);
    await expect(build.getByRole("link", { name: /Residential Build/ })).toHaveAttribute("href", "/residential-build");
    await design.getByRole("link", { name: /Retail & Commercial/ }).click();
    await expect(page).toHaveURL(/\/retail-commercial$/);
    await expect(dialog).toBeHidden();
  });
});
