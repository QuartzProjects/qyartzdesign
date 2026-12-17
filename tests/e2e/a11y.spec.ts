import { AxeBuilder } from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { isolateIp, routes } from "./helpers";

async function audit(page: Page, label: string) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
    .analyze();
  const summary = results.violations.map((v) => `${label}: ${v.id} (${v.impact}) ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`);
  expect(summary).toEqual([]);
}

test.describe("accessibility (axe, WCAG 2.2 AA)", () => {
  for (const route of [...routes, "/not-a-page"]) {
    test(`desktop ${route}`, async ({ page }) => {
      await page.goto(route);
      await audit(page, route);
    });

    test(`mobile ${route}`, async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto(route);
      await audit(page, route);
    });
  }

  test("open mobile menu", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    await page.getByRole("button", { name: "Menu" }).click();
    await audit(page, "menu");
  });

  test("form in its error, failure and done states", async ({ page }) => {
    await isolateIp(page);
    await page.goto("/enquire");
    await page.getByRole("button", { name: "Send enquiry" }).click();
    await audit(page, "form errors");

    await page.getByLabel("Name").fill("Ada Lovelace");
    await page.getByLabel("Email").fill("ada@example.com");
    await page.getByRole("radio", { name: "3D Design" }).check();
    await page.getByLabel("About your project").fill("Renders for a loft conversion, please.");
    await page.route("**/api/enquire", (r) => r.fulfill({ status: 502, contentType: "application/json", body: '{"ok":false,"message":"Down."}' }));
    await page.getByRole("button", { name: "Send enquiry" }).click();
    await expect(page.locator(".form-alert")).toBeVisible();
    await audit(page, "form failure");

    await page.unroute("**/api/enquire");
    await page.getByRole("button", { name: "Send enquiry" }).click();
    await expect(page.getByRole("status")).toBeVisible();
    await audit(page, "form handoff");
  });

  test("still usable at 200% text zoom and with WCAG text spacing", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    for (const route of routes) {
      await page.goto(route);
      await page.addStyleTag({
        content: `html { font-size: 200% !important; }
          * { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }
          p { margin-bottom: 2em !important; }`,
      });
      const overflow = await page.evaluate((vw) => document.documentElement.scrollWidth - vw, page.viewportSize()!.width);
      expect(overflow, route).toBeLessThanOrEqual(0);
    }
  });

  test("320px reflow (equivalent to 400% zoom)", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 256 });
    for (const route of routes) {
      await page.goto(route);
      const overflow = await page.evaluate((vw) => document.documentElement.scrollWidth - vw, page.viewportSize()!.width);
      expect(overflow, route).toBeLessThanOrEqual(0);
    }
  });
});
