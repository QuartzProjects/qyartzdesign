import { expect, test } from "@playwright/test";

import { servicePaths, trackErrors } from "./helpers";

const design = ["/interior-design", "/retail-commercial", "/3d-design", "/ffe-specification"];
const build = ["/residential-build", "/commercial-fit-out"];

test.describe("services page", () => {
  test("lists every offered service once, under Design and Build", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/services");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Design to build, one accountable team.");
    await expect(page.locator("h1 em")).toHaveText("one");

    const hrefs = (group: string) =>
      page.locator(`#${group} .service-row a`).evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    expect(await hrefs("design")).toEqual(design);
    expect(await hrefs("build")).toEqual(build);
    expect([...design, ...build].toSorted()).toEqual(servicePaths.toSorted());
    await expect(page.getByRole("heading", { level: 2, name: "Design", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Build", exact: true })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("the whole service row is the link", async ({ page }) => {
    await page.goto("/services");
    const row = page.locator("#build .service-row").first();
    await row.scrollIntoViewIfNeeded();
    const summary = (await row.locator(".service-row__summary").boundingBox())!;
    await page.mouse.click(summary.x + summary.width / 2, summary.y + summary.height / 2);
    await expect(page).toHaveURL(/\/residential-build$/);
  });

  test("the finder starts an enquiry at the right scope", async ({ page }) => {
    await page.goto("/services");
    const finder = page.locator(".finder");
    await expect(finder.getByRole("heading", { level: 2 })).toHaveText("Where does your project start?");
    const links = finder.locator(".finder-card a");
    expect(await links.evaluateAll((as) => as.map((a) => [a.textContent, a.getAttribute("href")]))).toEqual([
      ["Design only", "/enquire?scope=design"],
      ["Design + 3D", "/enquire?scope=design-3d"],
      ["Design & build", "/enquire?scope=design-build"],
    ]);
    await links.nth(2).click();
    await expect(page).toHaveURL(/\/enquire\?scope=design-build$/);
  });

  test("lists the services for search engines", async ({ page }) => {
    await page.goto("/services");
    const nodes = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((t) => JSON.parse(t));
    const list = nodes.find((n) => n["@type"] === "ItemList");
    expect(list.itemListElement.map((item: { url: string }) => new URL(item.url).pathname)).toEqual([...design, ...build]);
  });

  test("is reached from the Services menu, and #design and #build land on their groups", async ({ page }) => {
    await page.goto("/studio");
    await page.locator(".nav-services__toggle").click();
    await page.locator("#services-menu").getByRole("link", { name: /All services/ }).click();
    await expect(page).toHaveURL(/\/services$/);
    await page.goto("/services#build");
    await expect(page.locator("#build")).toBeInViewport();
    // The heading lands clear of the condensed header.
    const top = (await page.locator("#build").boundingBox())!.y;
    expect(top).toBeGreaterThanOrEqual(64);
  });
});
