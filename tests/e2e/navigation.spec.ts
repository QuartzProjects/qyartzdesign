import { expect, test } from "@playwright/test";

import { routes, servicePaths, trackErrors } from "./helpers";

/** The only links that leave the site: the ICO's complaints page, from the privacy notice. */
const offSite = ["https://ico.org.uk/make-a-complaint/"];

test.describe("links and navigation", () => {
  test("every internal link on every page resolves, and every #anchor exists", async ({ page, request }) => {
    const seen = new Map<string, number>();
    const anchors = new Set<string>();
    const external: string[] = [];

    for (const route of routes) {
      await page.goto(route);
      const hrefs = await page.$$eval("a[href]", (as) => as.map((a) => a.getAttribute("href")!));
      for (const href of hrefs) {
        if (href.startsWith("tel:") || href.startsWith("mailto:")) {
          external.push(href);
          continue;
        }
        // Links off the site are few, and named here; the suite runs offline, so they aren't fetched.
        if (/^https?:\/\//.test(href)) {
          expect(offSite, `external link on ${route}`).toContain(href);
          continue;
        }
        const [path, hash] = href.split("#");
        if (hash) anchors.add(`${path || route}#${hash}`);
        if (path && !seen.has(path)) seen.set(path, 0);
      }
    }

    for (const path of seen.keys()) {
      const res = await request.get(path);
      expect(res.status(), `GET ${path}`).toBe(200);
    }

    for (const anchor of anchors) {
      const [path, hash] = anchor.split("#");
      await page.goto(path);
      await expect(page.locator(`[id="${hash}"]`), anchor).toHaveCount(1);
    }

    for (const href of external) {
      if (href.startsWith("tel:")) expect(href).toBe("tel:+442080361217");
      else expect(href).toMatch(/^mailto:[^@\s]+@designbyquartz\.com(\?.*)?$/);
    }
  });

  test("desktop header links go where they say and mark the current page", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Main" });

    await nav.getByRole("link", { name: "Studio" }).click();
    await expect(page).toHaveURL(/\/studio$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("before");
    await expect(nav.getByRole("link", { name: "Studio" })).toHaveAttribute("aria-current", "page");

    await nav.getByRole("link", { name: "Book a consultation" }).click();
    await expect(page).toHaveURL(/\/enquire$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Begin your project");

    await nav.getByRole("link", { name: "Work" }).click();
    await expect(page).toHaveURL(/\/work$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("imagined");
    await expect(nav.getByRole("link", { name: "Work" })).toHaveAttribute("aria-current", "page");
    await expect(nav.getByRole("link", { name: "Studio" })).not.toHaveAttribute("aria-current", "page");

    // "Services" opens the menu of service pages.
    await nav.getByText("Services", { exact: true }).click();
    await nav.getByRole("link", { name: /Retail & Commercial/ }).click();
    await expect(page).toHaveURL(/\/retail-commercial$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("perform");

    await page.getByRole("link", { name: "Quartz Projects, home" }).first().click();
    await expect(page).toHaveURL(/\/$/);
    expect(errors).toEqual([]);
  });

  test("the footer lists every service and the studio's pages, and how to get in touch", async ({ page }) => {
    await page.goto("/");
    const footer = page.locator("footer.site-footer");
    const services = footer.getByRole("navigation", { name: "Services" }).getByRole("link");
    expect(await services.evaluateAll((as) => as.map((a) => a.getAttribute("href")))).toEqual(servicePaths);
    const studio = footer.getByRole("navigation", { name: "Studio" });
    await expect(studio.getByRole("link", { name: "Work", exact: true })).toHaveAttribute("href", "/work");
    await expect(studio.getByRole("link", { name: "About the studio" })).toHaveAttribute("href", "/studio");
    await expect(studio.getByRole("link", { name: "Book a consultation" })).toHaveAttribute("href", "/enquire");
    await studio.getByRole("link", { name: "How we work" }).click();
    await expect(page).toHaveURL(/\/studio#process$/);
    await expect(page.locator("#process")).toBeInViewport();
    await expect(footer.getByRole("link", { name: "0208 036 1217" })).toHaveAttribute("href", "tel:+442080361217");
    await expect(footer.getByText("A Quartz London company")).toBeVisible();
  });

  test("inner pages show where they sit, for people and search engines", async ({ page }) => {
    const pages: [string, string[]][] = [
      ["/work", ["Home", "Work"]],
      ["/work/period-office", ["Home", "Work", "Period Office"]],
      ["/studio", ["Home", "Studio"]],
      ["/enquire", ["Home", "Book a consultation"]],
      ["/services", ["Home", "Services"]],
      [servicePaths[0]!, ["Home", "Services", "Interior Design"]],
    ];
    for (const [path, trail] of pages) {
      await page.goto(path);
      const nav = page.getByRole("navigation", { name: "Breadcrumb" });
      expect(await nav.getByRole("listitem").allTextContents(), path).toEqual(trail);
      await expect(nav.locator("[aria-current=page]")).toHaveText(trail.at(-1)!);
      const lists = (await page.locator('script[type="application/ld+json"]').allTextContents())
        .map((text) => JSON.parse(text))
        .flatMap((json) => json["@graph"] ?? [json])
        .filter((node) => node["@type"] === "BreadcrumbList");
      expect(lists, path).toHaveLength(1);
      expect(lists[0].itemListElement.map((item: { name: string }) => item.name)).toEqual(trail);
    }
    await page.goto("/");
    await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toHaveCount(0);
  });

  test("calls to action lead to the enquiry form", async ({ page }) => {
    await page.goto("/");
    await page.locator(".hero").getByRole("link", { name: "Book a consultation" }).click();
    await expect(page).toHaveURL(/\/enquire$/);
    await page.goBack();
    await page.locator(".consult-band").getByRole("link", { name: /Book a consultation/ }).click();
    await expect(page).toHaveURL(/\/enquire$/);
    await expect(page.getByLabel("Name")).toBeVisible();
  });

  test("project pages: the next project runs through all of them", async ({ page }) => {
    // Tiles open the lightbox (lightbox.spec.ts); the pages are what links and search engines reach.
    await page.goto("/work/tech-accessories-store");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tech Accessories Store");

    // "Next project" runs through every project in order, then wraps around.
    const order = [
      "hostel-corridor-bar",
      "courtyard-garden",
      "open-plan-living",
      "the-apartment",
      "terrace-garden",
      "the-majlis",
      "the-main-suite",
      "bathrooms",
      "boutique-fit-out",
      "period-office",
      "hostel-coffee-bar",
      "residential-refurbishment",
      "tech-accessories-store",
    ];
    const nextLink = page.getByRole("navigation", { name: "Next project" }).getByRole("link");
    for (const slug of order) {
      await nextLink.click();
      await expect(page).toHaveURL(new RegExp(`/work/${slug}$`));
      await expect(page.getByRole("heading", { level: 1 })).not.toBeEmpty();
    }

    await page.goBack();
    await expect(page).toHaveURL(/\/work\/residential-refurbishment$/);

    // The call to action carries the project's service and the project itself to the form.
    await page.getByRole("link", { name: "Start a similar project" }).click();
    await expect(page).toHaveURL(/\/enquire\?type=interior-design&ref=residential-refurbishment$/);
    await expect(page.getByRole("radio", { name: "Interior Design" })).toBeChecked();
  });

  test("browser back and forward keep working", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Studio" }).click();
    await page.waitForURL(/studio/);
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Work" }).click();
    await page.waitForURL(/work/);
    await page.goBack();
    await expect(page).toHaveURL(/\/studio$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await page.goForward();
    await expect(page).toHaveURL(/\/studio$/);
  });

  test("unknown pages return a real 404 with a way home", async ({ page }) => {
    for (const path of ["/does-not-exist", "/work/not-a-project", "/work/boutique-fit-out/extra", "/studio/extra/deep"]) {
      const res = await page.goto(path);
      expect(res?.status(), path).toBe(404);
      await expect(page.getByRole("heading", { level: 1 })).toContainText("hasn't been");
    }
    const more = page.getByRole("navigation", { name: "Elsewhere on the site" });
    await expect(more.getByRole("link")).toHaveText(["Services", "The studio", "Book a consultation"]);
    await page.getByRole("link", { name: "Back to the homepage" }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("the footer links to the privacy and accessibility statements", async ({ page }) => {
    await page.goto("/");
    const legal = page.getByRole("contentinfo").getByRole("navigation", { name: "Legal" });
    await legal.getByRole("link", { name: "Privacy" }).click();
    await expect(page).toHaveURL(/\/privacy$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Your details");
    await page.getByRole("contentinfo").getByRole("navigation", { name: "Legal" }).getByRole("link", { name: "Accessibility" }).click();
    await expect(page).toHaveURL(/\/accessibility$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("A website for");
  });

  test("keyboard: skip link is first, then the header in visual order", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();

    const order: string[] = [];
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press("Tab");
      order.push(await page.evaluate(() => (document.activeElement as HTMLElement).innerText || document.activeElement!.getAttribute("aria-label") || ""));
    }
    expect(order.map((t) => t.replace(/\s+/g, " ").trim().toLowerCase())).toEqual([
      "services",
      "work",
      "studio",
      "quartz projects, home",
      "call 0208 036 1217",
      "book a consultation",
    ]);

    // Skip link moves focus to the main content.
    await page.goto("/");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await expect(page.locator("#main")).toBeFocused();
  });

  test("focus is always visible", async ({ page }) => {
    await page.goto("/");
    for (let i = 0; i < 14; i++) {
      await page.keyboard.press("Tab");
      const outline = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        // A stretched link draws its ring on the ::after overlay that covers the whole card.
        const own = getComputedStyle(el);
        const s = own.outlineStyle === "none" ? getComputedStyle(el, "::after") : own;
        return { style: s.outlineStyle, width: parseFloat(s.outlineWidth), tag: el.tagName };
      });
      expect(outline.style, `focus ring on tab stop ${i + 1} (${outline.tag})`).not.toBe("none");
      expect(outline.width).toBeGreaterThanOrEqual(2);
    }
  });

  test("hover states respond", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const card = page.locator(".tile__link").first();
    const img = card.locator("img");
    await card.hover();
    await expect
      .poll(async () => img.evaluate((el) => getComputedStyle(el).transform))
      .not.toBe("none");
    const button = page.locator(".hero").getByRole("link", { name: "Book a consultation" });
    const before = await button.evaluate((el) => getComputedStyle(el).backgroundColor);
    await button.hover();
    await expect.poll(async () => button.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(before);
  });
});

test.describe("case study", () => {
  test("shows the facts it has, and no empty story blocks", async ({ page }) => {
    await page.goto("/work/hostel-coffee-bar");
    const facts = page.locator(".case-facts dt");
    await expect(facts).toHaveText(["Sector", "Services", "Status", "Scope"]);
    await expect(page.locator(".case-head .eyebrow")).toHaveText("Hospitality · 3D visualisation");
    // The brief, approach and outcome appear once written; none is yet.
    await expect(page.locator(".case-story")).toHaveCount(0);
    // The gallery holds the pictures after the cover, each opening the box at its own index.
    await expect(page.locator(".case-gallery a[data-lightbox-image]")).toHaveCount(2);
    expect(
      await page.locator(".case-gallery a[data-lightbox-image]").evaluateAll((links) =>
        links.map((a) => a.getAttribute("data-lightbox-image")),
      ),
    ).toEqual(["1", "2"]);
    await expect(page.getByRole("navigation", { name: "Next project" }).getByRole("link")).toHaveAttribute(
      "href",
      "/work/residential-refurbishment",
    );
  });

  test("a project with one picture has no gallery", async ({ page }) => {
    await page.goto("/work/period-office");
    await expect(page.locator(".case-gallery")).toHaveCount(0);
    await expect(page.locator(".case-hero__hint")).toHaveText("View larger");
  });

  test("panoramas take a full row of the gallery; the pictures between them pair up", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/work/terrace-garden");
    await expect(page.locator(".case-hero__hint")).toHaveText("View all 8 images");
    const items = page.locator(".case-gallery__item");
    const slots = await items.evaluateAll((els) =>
      els.map((el) => el.className.match(/--(large|small|solo)/)![1] + (el.classList.contains("is-panorama") ? " panorama" : "")),
    );
    expect(slots).toEqual(["large", "small", "solo panorama", "small", "large", "solo panorama", "solo"]);
    const gallery = (await page.locator(".case-gallery").boundingBox())!;
    for (const index of [2, 5]) {
      const box = (await items.nth(index).boundingBox())!;
      expect(box.width, `picture ${index + 1}`).toBeCloseTo(gallery.width, 0);
      expect(box.width / box.height, `picture ${index + 1}`).toBeCloseTo(16 / 9, 1);
    }
  });
});
