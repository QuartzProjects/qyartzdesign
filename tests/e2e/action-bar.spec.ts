import { expect, test, type Page } from "@playwright/test";

import { trackErrors, waitForHydration } from "./helpers";

const bar = (page: Page) => page.getByRole("navigation", { name: "Call or book" });

test.describe("phone action bar @mobile", () => {
  test("offers Call and Book at the foot of the screen", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/studio");
    await expect(bar(page)).toBeVisible();
    const call = bar(page).getByRole("link", { name: "Call 0208 036 1217" });
    const book = bar(page).getByRole("link", { name: "Book a consultation" });
    await expect(call).toHaveAttribute("href", "tel:+442080361217");
    await expect(book).toHaveAttribute("href", "/enquire");

    const viewport = page.viewportSize()!;
    const box = (await bar(page).boundingBox())!;
    expect(Math.round(box.y + box.height)).toBe(viewport.height);
    expect(box.width).toBe(viewport.width);

    // Book gets the larger share (1fr / 1.6fr), and both are full tap targets.
    const [c, b] = [(await call.boundingBox())!, (await book.boundingBox())!];
    expect(b.width / c.width).toBeGreaterThan(1.45);
    expect(b.width / c.width).toBeLessThan(1.75);
    expect(c.height).toBeGreaterThanOrEqual(44);
    expect(b.height).toBeGreaterThanOrEqual(44);

    await book.click();
    await expect(page).toHaveURL(/\/enquire$/);
    expect(errors).toEqual([]);
  });

  test("never covers the end of the page", async ({ page }) => {
    await page.goto("/work");
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    const footer = (await page.locator(".site-footer").boundingBox())!;
    const top = (await bar(page).boundingBox())!.y;
    expect(Math.round(footer.y + footer.height)).toBeLessThanOrEqual(Math.round(top) + 1);
  });

  test("stays away from the enquiry page", async ({ page }) => {
    await page.goto("/enquire");
    await expect(bar(page)).toBeHidden();
    // And the page keeps no empty room for it.
    expect(await page.evaluate(() => getComputedStyle(document.body).paddingBottom)).toBe("0px");
  });

  test("hides while the menu is open", async ({ page }) => {
    await page.goto("/");
    await waitForHydration(page);
    await page.getByRole("button", { name: "Menu" }).click();
    await expect(bar(page)).toBeHidden();
    await page.keyboard.press("Escape");
    await expect(bar(page)).toBeVisible();
  });

  test("hides while the lightbox is open", async ({ page }) => {
    await page.goto("/work");
    await waitForHydration(page);
    await page.locator(".work-card__link").first().click();
    await expect(page.locator(".lightbox")).toBeVisible();
    await expect(bar(page)).toBeHidden();
    await page.keyboard.press("Escape");
    await expect(page.locator(".lightbox")).toBeHidden();
    await expect(bar(page)).toBeVisible();
  });

  test("hides while someone is typing, so it never sits on the keyboard", async ({ page }) => {
    await page.goto("/studio");
    await waitForHydration(page);
    // No page with a field shows the bar yet, so the test adds one.
    await page.evaluate(() => {
      const input = document.createElement("input");
      input.type = "text";
      input.setAttribute("aria-label", "Test field");
      document.querySelector("main")!.prepend(input);
    });
    await page.getByRole("textbox", { name: "Test field" }).focus();
    await expect(bar(page)).toBeHidden();
    await page.getByRole("textbox", { name: "Test field" }).blur();
    await expect(bar(page)).toBeVisible();
  });

  test("works without JavaScript", async ({ browser }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await context.newPage();
    await page.goto("/");
    await expect(bar(page).getByRole("link", { name: "Book a consultation" })).toBeVisible();
    await context.close();
  });
});

test.describe("phone action bar on a desktop", () => {
  test("is not shown: the header has both", async ({ page }) => {
    await page.goto("/");
    await expect(bar(page)).toBeHidden();
    expect(await page.evaluate(() => getComputedStyle(document.body).paddingBottom)).toBe("0px");
  });
});
