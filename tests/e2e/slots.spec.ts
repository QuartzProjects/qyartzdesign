import { expect, test } from "@playwright/test";

import { servicePaths } from "./helpers";

/*
 * Content slots (src/lib/content.ts, services.ts): testimonials, guide prices, founders and
 * accreditations render nothing until the studio supplies real content. No placeholder
 * quote, price, biography or logo may reach the site.
 */
test.describe("empty content slots render nothing", () => {
  test("no testimonial on the home page or the service pages", async ({ page }) => {
    for (const path of ["/", ...servicePaths]) {
      await page.goto(path);
      await expect(page.locator(".testimonial"), path).toHaveCount(0);
      await expect(page.locator("blockquote"), path).toHaveCount(0);
    }
  });

  test("no guide price on the service pages", async ({ page }) => {
    for (const path of servicePaths) {
      await page.goto(path);
      await expect(page.locator(".from-price"), path).toHaveCount(0);
      await expect(page.locator("main"), path).not.toContainText("£");
    }
  });

  test("no founders or accreditations on the Studio page", async ({ page }) => {
    await page.goto("/studio");
    await expect(page.locator(".founders")).toHaveCount(0);
    await expect(page.locator(".accreditations")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: /founders|accreditations/i })).toHaveCount(0);
    // The rest of the page is there: story, values (the one cream band) and the process.
    await expect(page.locator("#story-heading")).toHaveText("Our story");
    await expect(page.locator(".cream-band")).toHaveCount(1);
    await expect(page.locator(".cream-band li")).toHaveCount(3);
    await expect(page.locator("#process .process-steps li")).toHaveCount(5);
  });
});
