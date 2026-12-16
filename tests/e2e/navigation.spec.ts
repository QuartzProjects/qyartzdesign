import { expect, test } from "@playwright/test";

import { routes, trackErrors } from "./helpers";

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
        expect(href, `absolute external link on ${route}`).not.toMatch(/^https?:\/\//);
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

    await nav.getByRole("link", { name: "Journal" }).click();
    await expect(page).toHaveURL(/\/journal$/);
    await expect(nav.getByRole("link", { name: "Journal" })).toHaveAttribute("aria-current", "page");
    await expect(nav.getByRole("link", { name: "Studio" })).not.toHaveAttribute("aria-current", "page");

    await nav.getByRole("link", { name: "Enquire" }).first().click();
    await expect(page).toHaveURL(/\/enquire$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Begin your project");

    // Section links work from another page: home, then scroll to the section.
    await nav.getByRole("link", { name: "Work" }).click();
    await expect(page).toHaveURL(/\/#work$/);
    await expect(page.locator("#work")).toBeInViewport();

    // "Services" opens a menu of the three service pages.
    await nav.getByText("Services", { exact: true }).click();
    await nav.getByRole("link", { name: /Retail & Commercial/ }).click();
    await expect(page).toHaveURL(/\/retail-commercial$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("perform");

    await page.getByRole("link", { name: "Quartz Projects, home" }).first().click();
    await expect(page).toHaveURL(/\/$/);
    expect(errors).toEqual([]);
  });

  test("calls to action lead to the enquiry form", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Begin your project" }).click();
    await expect(page).toHaveURL(/\/enquire$/);
    await page.goBack();
    await page.getByRole("link", { name: "Request a consultation" }).click();
    await expect(page).toHaveURL(/\/enquire$/);
    await expect(page.getByLabel("Name")).toBeVisible();
  });

  test("work cards open projects; next/previous cycle through all of them", async ({ page }) => {
    await page.goto("/");
    const cards = page.locator(".work-card__link");
    await expect(cards).toHaveCount(4);
    await cards.nth(1).click();
    await expect(page).toHaveURL(/\/work\/tech-accessories-store$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tech Accessories Store");

    // Next/previous run through every project in order, then wrap around.
    const order = [
      "period-office",
      "residential-refurbishment",
      "hostel-coffee-bar",
      "hostel-corridor-bar",
      "boutique-fit-out",
      "tech-accessories-store",
    ];
    for (const slug of order) {
      await page.getByRole("link", { name: /^Next →/ }).click();
      await expect(page).toHaveURL(new RegExp(`/work/${slug}$`));
      await expect(page.getByRole("heading", { level: 1 })).not.toBeEmpty();
    }

    await page.getByRole("link", { name: /^← Previous/ }).click();
    await expect(page).toHaveURL(/\/work\/boutique-fit-out$/);

    // Project CTA pre-selects the matching project type on the form.
    await page.getByRole("link", { name: "Start a conversation" }).click();
    await expect(page).toHaveURL(/\/enquire\?type=retail-commercial$/);
    await expect(page.getByRole("radio", { name: "Retail & Commercial" })).toBeChecked();
  });

  test("browser back and forward keep working", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Studio" }).click();
    await page.waitForURL(/studio/);
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Journal" }).click();
    await page.waitForURL(/journal/);
    await page.goBack();
    await expect(page).toHaveURL(/\/studio$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await page.goForward();
    await expect(page).toHaveURL(/\/studio$/);
  });

  test("unknown pages return a real 404 with a way home", async ({ page }) => {
    for (const path of ["/does-not-exist", "/work/not-a-project", "/work/", "/studio/extra/deep"]) {
      const res = await page.goto(path);
      expect(res?.status(), path).toBe(404);
      await expect(page.getByRole("heading", { level: 1 })).toContainText("hasn't been");
    }
    await page.getByRole("link", { name: "Back to the homepage" }).click();
    await expect(page).toHaveURL(/\/$/);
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
    expect(order.map((t) => t.trim().toLowerCase())).toEqual([
      "services",
      "work",
      "studio",
      "quartz projects, home",
      "journal",
      "enquire",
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
    const card = page.locator(".work-card__link").first();
    const img = card.locator("img");
    await card.hover();
    await expect
      .poll(async () => img.evaluate((el) => getComputedStyle(el).transform))
      .not.toBe("none");
    const button = page.getByRole("link", { name: "Begin your project" });
    const before = await button.evaluate((el) => getComputedStyle(el).backgroundColor);
    await button.hover();
    await expect.poll(async () => button.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(before);
  });
});
