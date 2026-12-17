import { expect, test, type Page } from "@playwright/test";

import { fillEnquiry, isolateIp, routes } from "./helpers";

/**
 * Every link, button and field can be tapped anywhere across at least 44×44px.
 *
 * Checked by hit-testing rather than by measuring boxes, so it counts what a finger
 * actually lands on: a card's stretched link counts as the whole card, and a neighbour
 * that overlaps a target counts against it. From the middle of each target the test
 * walks out a pixel at a time, up, down, left and right, while the target is still what
 * is hit, and needs at least 44 pixels each way.
 */
const MIN = 44;
const TARGETS = 'a[href], button, summary, input:not([type="hidden"]), select, textarea, [role="button"], [tabindex="0"]';

async function smallTargets(page: Page, within = "body") {
  return page.evaluate(
    ({ root, selector, min }) => {
      const misses: string[] = [];
      for (const el of document.querySelector(root)!.querySelectorAll<HTMLElement>(selector)) {
        // The honeypot is hidden from people on purpose; the skip link is checked on its own.
        if (el.closest('[aria-hidden="true"]') || el.classList.contains("skip-link")) continue;
        // Skips anything not shown, such as the inside of a closed <details>.
        if (!el.checkVisibility({ visibilityProperty: true })) continue;

        // A checkbox or radio is tapped through its label.
        const label = el.matches('input[type="checkbox"], input[type="radio"]') ? (el as HTMLInputElement).labels?.[0] : undefined;
        const target = label ?? el;
        target.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
        // A link that wraps onto two lines is judged by its larger part.
        const box = [...target.getClientRects()].reduce((a, b) => (b.width * b.height > a.width * a.height ? b : a));
        // Whole pixels, as the browser hit-tests in whole pixels.
        const x = Math.floor(box.left + box.width / 2);
        const y = Math.floor(box.top + box.height / 2);
        const lands = (px: number, py: number) => {
          const hit = document.elementFromPoint(px, py);
          return !!hit && (el.contains(hit) || !!label?.contains(hit));
        };
        const reach = (dx: number, dy: number) => {
          let n = 0;
          while (n < min && lands(x + dx * (n + 1), y + dy * (n + 1))) n++;
          return n;
        };
        const tall = lands(x, y) ? reach(0, -1) + 1 + reach(0, 1) : 0;
        const wide = lands(x, y) ? reach(-1, 0) + 1 + reach(1, 0) : 0;
        if (tall < min || wide < min) {
          const name = (el.getAttribute("aria-label") ?? el.textContent ?? (el as HTMLInputElement).name ?? "").trim().replace(/\s+/g, " ");
          misses.push(`${el.tagName.toLowerCase()}${el.className ? `.${String(el.className).split(" ")[0]}` : ""} "${name.slice(0, 40)}" tappable ${Math.min(wide, min)}×${Math.min(tall, min)}`);
        }
      }
      return misses;
    },
    { root: within, selector: TARGETS, min: MIN },
  );
}

async function everyPage(page: Page) {
  const misses: string[] = [];
  for (const route of [...routes, "/a-page-that-does-not-exist"]) {
    await page.goto(route);
    // Opens every FAQ answer, so the links inside them are checked too.
    await page.locator("main details").evaluateAll((all) => all.forEach((d) => ((d as HTMLDetailsElement).open = true)));
    misses.push(...(await smallTargets(page)).map((m) => `${route}: ${m}`));
  }
  expect(misses).toEqual([]);
}

test.describe("tap targets are at least 44px", () => {
  test("on every page, on a phone @mobile", async ({ page }) => {
    test.setTimeout(120_000);
    await everyPage(page);
  });

  test("on every page, on a desktop", async ({ page }) => {
    test.setTimeout(120_000);
    await everyPage(page);
  });

  test("in the phone menu @mobile", async ({ page }) => {
    await page.goto("/work");
    await page.getByRole("button", { name: "Menu" }).click();
    await expect(page.locator(".mobile-menu")).toBeVisible();
    expect(await smallTargets(page, ".mobile-menu")).toEqual([]);
  });

  test("in the Services menu", async ({ page }) => {
    await page.goto("/studio");
    await page.locator(".nav-services__toggle").click();
    await expect(page.locator(".nav-services__panel")).toBeVisible();
    expect(await smallTargets(page, ".nav-services__panel")).toEqual([]);
  });

  // Untagged tests run in the desktop project, "@mobile" ones on a phone.
  for (const device of ["", " @mobile"]) {
    test(`on the skip link, once it is focused${device}`, async ({ page }) => {
      await page.goto("/");
      await page.keyboard.press("Tab");
      const skip = page.getByRole("link", { name: "Skip to content" });
      await expect(skip).toBeFocused();
      const box = (await skip.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
    });

    test(`in the list of things to fix on the enquiry form${device}`, async ({ page }) => {
      await page.goto("/enquire");
      await page.getByRole("button", { name: "Send enquiry" }).click();
      await expect(page.getByRole("alert").filter({ hasText: "things to fix" })).toBeVisible();
      expect(await smallTargets(page, ".form-alert")).toEqual([]);
    });

    for (const outcome of [
      { name: "handed to email", status: 200, body: { ok: true, delivered: false } },
      { name: "sent", status: 200, body: { ok: true, delivered: true } },
      { name: "failed", status: 502, body: { ok: false, code: "delivery_failed", message: "We couldn't send your enquiry just now." } },
    ]) {
      test(`once an enquiry is ${outcome.name}${device}`, async ({ page }) => {
        await isolateIp(page);
        await page.route("**/api/enquire", (route) =>
          route.fulfill({ status: outcome.status, contentType: "application/json", body: JSON.stringify(outcome.body) }),
        );
        await page.goto("/enquire");
        await fillEnquiry(page);
        await page.getByRole("button", { name: "Send enquiry" }).click();
        await expect(page.getByRole(outcome.status === 200 ? "status" : "alert").filter({ hasText: /Thank you|hasn't been sent/ })).toBeVisible();
        expect(await smallTargets(page, "main")).toEqual([]);
      });
    }
  }
});
